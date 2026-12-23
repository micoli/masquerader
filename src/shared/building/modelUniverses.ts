import type { Universe } from './buildingSchema'

// Models a single universe may use; any model not listed here fits every universe.
const MODEL_UNIVERSES: Record<string, Universe> = {
  'server-rack': 'science-fiction',
  'specimen-tube': 'science-fiction',
  'holo-table': 'science-fiction',
  'drone-dock': 'science-fiction',
  'plasma-conduit': 'science-fiction',
  hydroponics: 'science-fiction',
}

export const isModelFit = (model: string, universe: Universe): boolean => (MODEL_UNIVERSES[model] ?? universe) === universe
