import { type Building, compile, fromJson, isWall } from '../../../src/shared/building/building'
import type { BuildingJson } from '../../../src/shared/building/buildingSchema'
import { isSideways, type Rect } from '../../../src/shared/building/furnish'
import { isHangable } from '../../../src/shared/building/hangings'

export const MODEL_SIZES: Record<string, [number, number]> = {
  'dining-table': [2, 1],
  sofa: [2, 1],
  bed: [2, 1],
  piano: [2, 2],
  fireplace: [2, 1],
  altar: [2, 1],
  pew: [2, 1],
  hydroponics: [2, 1],
}

// The size of a model on the floor, once turned.
export const sizeOf = (model: string, turn = 0): [number, number] => {
  const [width, height] = MODEL_SIZES[model] ?? [1, 1]
  return isSideways(turn) ? [height, width] : [width, height]
}

// Where a station fixture stands: the game centres the model on the centre of the prop cell.
export const fixtureFootprint = (model: string, prop: { x: number; y: number }, turn = 0): Rect => {
  const [width, height] = sizeOf(model, turn)
  return { x: prop.x - width / 2, y: prop.y - height / 2, width, height }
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

// Whether a unit square, possibly half a cell off the grid, lies entirely on the floor.
export const onFloor = (built: Building, { x, y }: { x: number; y: number }): boolean =>
  [0.25, 0.75].every((dx) => [0.25, 0.75].every((dy) => !isWall(built, x + dx, y + dy)))

export const isOrnament = (model: string) => model.startsWith('rug-') || isHangable(model)
export const isPlaceable = (model: string) => !AUTOMATIC.has(model)

// The compiled building, or null while the file points at rooms that do not exist.
export const compiled = (json: BuildingJson): Building | null => {
  try {
    return compile(fromJson(json, false))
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
