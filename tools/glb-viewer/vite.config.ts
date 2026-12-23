import { glbViewer } from '@micoli/glb-viewer'
import { defineConfig } from 'vite'
import { healthcheck } from '../healthcheck.ts'

export default defineConfig(
  glbViewer({
    root: import.meta.dirname,
    title: 'Masquerader GLB viewer',
    port: 5190,
    look: 'indoor',
    plugins: [healthcheck('mq-glb-viewer')],
  }),
)
