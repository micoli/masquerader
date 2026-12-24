import { defineConfig } from '@playwright/test'

// Plays on the deployed game with the installed Chrome, over the real relays.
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
  use: {
    baseURL: process.env.SMOKE_URL ?? 'https://micoli.github.io/masquerader/',
    channel: 'chrome',
    locale: 'en-US',
    viewport: { width: 1280, height: 800 },
    // Several 3D games at once are too slow without the graphics card.
    launchOptions: { args: ['--enable-gpu', '--ignore-gpu-blocklist'] },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
})
