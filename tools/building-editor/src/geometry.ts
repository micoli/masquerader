import { type Building, compile, fromJson } from '../../../src/shared/building/building'
import type { BuildingJson } from '../../../src/shared/building/buildingSchema'

export const MODEL_SIZES: Record<string, [number, number]> = {
  'dining-table': [2, 1],
  sofa: [2, 1],
  bed: [2, 1],
  piano: [2, 2],
  fireplace: [2, 1],
  altar: [1, 2],
  pew: [1, 2],
}

const AUTOMATIC = new Set([
  'wire-box',
  'card-reader',
  'safe',
  'butterflies',
  'gramophone',
  'tray-table',
  'fuse-box',
  'valve',
  'vent',
  'bell',
])

export const isOrnament = (model: string) => model.startsWith('rug-') || model.startsWith('painting-')
export const isPlaceable = (model: string) => !AUTOMATIC.has(model)

// The compiled building, or null while the file points at rooms that do not exist.
export const compiled = (json: BuildingJson): Building | null => {
  try {
    return compile(fromJson(json))
  } catch {
    return null
  }
}

const PALETTE = ['#a56d40', '#9c2630', '#2f6b4a', '#2f4f8f', '#c99b45', '#62646e', '#8c8678', '#c26238']

export const colourOf = (model: string): string => {
  let hash = 0
  for (const char of model) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return PALETTE[hash % PALETTE.length]!
}
