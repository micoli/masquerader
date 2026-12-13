import type { Plugin } from 'vite'

// Lets tools/pitchfork-preview.sh tell which service answers on a port.
export const healthcheck = (service: string): Plugin => ({
  name: 'healthcheck',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use('/healthcheck', (_req, res) => {
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify({ service }))
    })
  },
})
