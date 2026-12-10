import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { writeGlb } from './glb.ts'
import { triangleCount } from './mesh.ts'
import { palette } from './kit.ts'
import { MODELS } from './models.ts'

const TRIANGLE_BUDGET = 2000
const outDir = process.env.PROPS_OUT ?? resolve(import.meta.dirname, '../../public/models/props')
const names = process.argv.slice(2)

const unknown = names.filter((name) => !(name in MODELS))
if (unknown.length > 0) {
  console.error(`unknown models: ${unknown.join(', ')}`)
  process.exit(1)
}

mkdirSync(outDir, { recursive: true })
for (const name of names.length > 0 ? names : Object.keys(MODELS)) {
  const parts = MODELS[name]!()
  const triangles = await writeGlb(resolve(outDir, `${name}.glb`), name, parts, palette)
  const status = triangleCount(parts) > TRIANGLE_BUDGET ? 'OVER BUDGET' : 'ok'
  console.log(`${name}: ${triangles} tris (${status})`)
}
