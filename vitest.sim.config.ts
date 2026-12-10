import { defineConfig } from 'vitest/config'

// Whole rounds played between bots, checked for incoherent behaviour: slower than the unit tests.
export default defineConfig({ test: { include: ['src/**/*.sim.ts'], silent: false, testTimeout: 120_000, hookTimeout: 300_000 } })
