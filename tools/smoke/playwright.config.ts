import { resolve } from 'node:path'
import { defineConfig } from '@playwright/test'

const LOCAL_PORT = 4179
const local = process.env.SMOKE_LOCAL ? `http://localhost:${LOCAL_PORT}/masquerader/` : null

// Plays on the deployed game with the installed Chrome, over the real relays.
// With SMOKE_LOCAL, on the game built here, without the network.
export default defineConfig({
  testDir: '.',
  testMatch: '*.smoke.ts',
  outputDir: '../../node_modules/.cache/smoke',
  fullyParallel: true,
  workers: 2,
  retries: Number(process.env.SMOKE_RETRIES ?? 0),
  timeout: 120_000,
  expect: { timeout: 30_000 },
  reporter: 'list',
  webServer: local
    ? {
        command: `npx vite build --logLevel error --base=/masquerader/ --outDir node_modules/.cache/smoke-dist --emptyOutDir && npx vite preview --base=/masquerader/ --outDir node_modules/.cache/smoke-dist --port ${LOCAL_PORT} --strictPort`,
        cwd: resolve(import.meta.dirname, '../..'),
        url: local,
        timeout: 120_000,
      }
    : undefined,
  use: {
    baseURL: local ?? process.env.SMOKE_URL ?? 'https://micoli.github.io/masquerader/',
    channel: 'chrome',
    locale: 'en-US',
    viewport: { width: 1280, height: 800 },
    // Several 3D games at once are too slow without the graphics card.
    launchOptions: { args: ['--enable-gpu', '--ignore-gpu-blocklist'] },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
})
