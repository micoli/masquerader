import type { Universe } from '../shared/building/buildingSchema'

export interface Lighting {
  background: number
  ambient: { color: number; intensity: number }
  sun: { color: number; intensity: number }
  fog: { color: number; density: number } | null
}

const LIGHTING: Record<Universe, Lighting> = {
  historical: {
    background: 0x0d0b14,
    ambient: { color: 0xffffff, intensity: 0.9 },
    sun: { color: 0xfff1d6, intensity: 1.6 },
    fog: null,
  },
  'science-fiction': {
    background: 0x050a16,
    ambient: { color: 0xbcd4ff, intensity: 0.85 },
    sun: { color: 0xcfe4ff, intensity: 1.5 },
    fog: null,
  },
  horror: {
    background: 0x050806,
    ambient: { color: 0x8fae9a, intensity: 0.6 },
    sun: { color: 0xb9d6c0, intensity: 1.05 },
    fog: { color: 0x0a120d, density: 0.018 },
  },
}

export const lightingOf = (universe: Universe): Lighting => LIGHTING[universe]
