import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import type { IncomingMessage } from 'node:http'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { formatBuilding } from '../../src/shared/building/buildingFormat'
import type { BuildingJson } from '../../src/shared/building/buildingSchema'
import { healthcheck } from '../healthcheck'

const editorDir = dirname(fileURLToPath(import.meta.url))
const rootDir = resolve(editorDir, '../..')
const buildingsDir = resolve(rootDir, 'src/shared/building/buildings')
const propsDir = resolve(rootDir, 'public/models/props')
const VALID_ID = /^[a-z][a-z0-9-]{0,31}$/

const readBody = (req: IncomingMessage) =>
  new Promise<string>((done) => {
    let body = ''
    req.on('data', (chunk) => (body += chunk))
    req.on('end', () => done(body))
  })

const names = (dir: string, extension: string) =>
  readdirSync(dir)
    .filter((file) => file.endsWith(extension))
    .map((file) => file.slice(0, -extension.length))
    .sort()

// Reads and writes the building files of the game, and lists the props that can be placed.
const buildingApi = (): Plugin => ({
  name: 'building-api',
  configureServer(server) {
    server.middlewares.use('/api/models', (_req, res) => {
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify(names(propsDir, '.glb')))
    })
    server.middlewares.use('/api/buildings', async (req, res) => {
      const id = (req.url ?? '/').slice(1).split('?')[0]!
      res.setHeader('Content-Type', 'application/json')
      const fail = (status: number, message: string) => {
        res.statusCode = status
        res.end(JSON.stringify({ error: message }))
      }
      if (!id) return void res.end(JSON.stringify(names(buildingsDir, '.json')))
      if (!VALID_ID.test(id)) return fail(400, 'Invalid building id')
      const file = resolve(buildingsDir, `${id}.json`)
      if (req.method === 'GET') {
        try {
          return void res.end(readFileSync(file, 'utf8'))
        } catch {
          return fail(404, 'Unknown building')
        }
      }
      if (req.method !== 'PUT') return fail(405, 'Method not allowed')
      try {
        const building = JSON.parse(await readBody(req)) as BuildingJson
        if (building.id !== id) return fail(400, 'The id does not match the file')
        writeFileSync(file, formatBuilding(building))
        res.end(JSON.stringify({ saved: id }))
      } catch {
        fail(400, 'Invalid building')
      }
    })
  },
})

export default defineConfig({
  root: editorDir,
  publicDir: resolve(rootDir, 'public'),
  cacheDir: resolve(rootDir, 'node_modules/.vite-building-editor'),
  plugins: [react(), buildingApi(), healthcheck('mq-building-editor')],
  server: { host: 'localhost', port: 5191, strictPort: true, fs: { allow: [rootDir] } },
})
