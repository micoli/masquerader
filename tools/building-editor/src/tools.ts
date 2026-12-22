import type { BuildingJson, FurnishingJson, PlaceJson } from '../../../src/shared/building/buildingSchema'
import { isSideways, type Rect, wrapTurn } from '../../../src/shared/building/furnish'
import { hungOn, isHangable, turnOf, wallNear } from '../../../src/shared/building/hangings'
import type { SabotageKind, TaskKind } from '../../../src/shared/core/types'
import { collides } from '../../../src/shared/space/movement'
import { ornamentSpot } from './doorEdits'
import {
  addCorridor,
  addFurnishing,
  addRoom,
  addSabotage,
  addTemplate,
  addVent,
  contains,
  corridorsOf,
  doorFor,
  overlaps,
  placeOf,
  placesOf,
  remove,
  roomAt,
  roomsOf,
  type Selection,
  type Spot,
  samePlace,
  snapHalf,
  standingCell,
} from './edits'
import { compiled, isOrnament, MODEL_SIZES, onFloor } from './geometry'
import { cellsNear, existingPoints } from './magnet'

export type Tool =
  'select' | 'room' | 'corridor' | 'door' | 'furniture' | 'station' | 'vent' | 'sabotage' | 'screen' | 'camera' | 'spawn' | 'erase'

export interface ToolOptions {
  tool: Tool
  model: string
  turn: number
  kind: TaskKind
  sabotage: SabotageKind
  passage: number
  halfOnly?: boolean
  weld?: boolean
}

export interface Cell {
  x: number
  y: number
}

export interface Outcome {
  json: BuildingJson
  selection?: Selection | null
  pending?: PlaceJson | null
  status?: string
}

// The top left corner of what a pointer places: centred on it, to the nearest half cell.
export const anchorOf = ({ x, y }: Spot): Cell => ({ x: snapHalf(x - 0.5), y: snapHalf(y - 0.5) })

const footprint = (item: Exclude<FurnishingJson, { kind: 'hanging' }>) =>
  item.kind === 'furniture'
    ? { x: item.x, y: item.y, width: item.width ?? 1, height: item.height ?? 1 }
    : { x: item.x, y: item.y, width: 0.01, height: 0.01 }

const cellsOf = (item: { x: number; y: number; width?: number; height?: number }) =>
  Array.from({ length: item.width ?? 1 }, (_, i) =>
    Array.from({ length: item.height ?? 1 }, (_, j) => ({ x: item.x + i, y: item.y + j })),
  ).flat()

export const isDuplicate = (existing: FurnishingJson, item: FurnishingJson): boolean => {
  if (existing.kind === 'hanging' || item.kind === 'hanging') {
    return (
      existing.kind === 'hanging' &&
      item.kind === 'hanging' &&
      existing.model === item.model &&
      existing.room === item.room &&
      existing.side === item.side &&
      Math.hypot(existing.at[0] - item.at[0], existing.at[1] - item.at[1]) < 0.5
    )
  }
  if (existing.kind === 'furniture' && item.kind === 'furniture') return overlaps(footprint(existing), footprint(item))
  return existing.kind === item.kind && existing.model === item.model && existing.x === item.x && existing.y === item.y
}

const HANG_REACH = 1.5

const furnishingAt = (model: string, turn: number, cell: Cell, b: BuildingJson, rest: Spot, point: Spot): FurnishingJson | string => {
  if (isHangable(model)) {
    const wall = wallNear(b.rooms, point, HANG_REACH)
    return wall ? { kind: 'hanging', model, ...wall } : 'Hang a painting on a wall: click next to one'
  }
  if (!isOrnament(model)) {
    const [baseWidth, baseHeight] = MODEL_SIZES[model] ?? [1, 1]
    const [width, height] = isSideways(turn) ? [baseHeight, baseWidth] : [baseWidth, baseHeight]
    return {
      kind: 'furniture',
      model,
      x: cell.x,
      y: cell.y,
      ...(turn && { turn }),
      ...(width > 1 && { width }),
      ...(height > 1 && { height }),
    }
  }
  return { kind: 'ornament', model, ...rest, ...(turn && { turn }) }
}

const DEFAULT_SWEEP = 60

// A camera hangs on the inner face of a wall, aimed into its room, with the next free index.
const hungCamera = (b: BuildingJson, point: Spot): Outcome => {
  const wall = wallNear(b.rooms, point, HANG_REACH)
  if (!wall) return { json: b, status: 'Hang a camera on a wall: click next to one' }
  const cameras = b.cameras ?? []
  if (cameras.some(({ room, at }) => room === wall.room && Math.hypot(at[0] - wall.at[0], at[1] - wall.at[1]) < 0.5))
    return { json: b, status: 'Already a camera here' }
  const index = Math.max(0, ...cameras.map((camera) => camera.index)) + 1
  const turn = wrapTurn(Math.round(turnOf(hungOn(b.rooms[wall.room]!, { x: wall.at[0], y: wall.at[1] }, 'in').facing)))
  return {
    json: { ...b, cameras: [...cameras, { room: wall.room, at: wall.at, turn, sweep: DEFAULT_SWEEP, index }] },
    selection: { type: 'camera', index: cameras.length },
    status: `Camera ${index} hung in ${wall.room}`,
  }
}

export const drawRect = (b: BuildingJson, tool: 'room' | 'corridor', rect: Rect): Outcome => {
  if (tool === 'corridor') {
    if (corridorsOf(b).some((c) => contains(c, rect))) return { json: b, status: 'Corridor not added: it already exists' }
    return { json: addCorridor(b, rect), status: 'Corridor added' }
  }
  if (Object.values(roomsOf(b)).some((r) => overlaps(r, rect))) return { json: b, status: 'Room not added: it overlaps another room' }
  let n = Object.keys(b.rooms).length + 1
  while (b.rooms[`room${n}`]) n++
  const name = window.prompt('Room name (letters and digits, for example "library")', `room${n}`)?.trim()
  if (!name || b.rooms[name]) return { json: b, status: 'Room not added: the name is empty or already taken' }
  return { json: addRoom(b, name, rect), selection: { type: 'room', name }, status: `Room ${name} added` }
}

// A click lands when it added something (or set the pick up point of a delivery) where the player can stand or the furniture stands on the floor.
export const landed = (b: BuildingJson, outcome: Outcome, cell: Cell) => {
  if (outcome.json === b && !outcome.pending) return false
  const built = compiled(outcome.json)
  if (!built) return true
  const item = outcome.json.furnishings.length > b.furnishings.length ? outcome.json.furnishings.at(-1) : undefined
  if (item?.kind === 'furniture') return cellsOf(item).every((square) => onFloor(built, square))
  return !!item || !collides(built, cell.x + 0.5, cell.y + 0.5)
}

// A click where something is placed: when the cell under the pointer does not take it, a neighbouring cell within reach may.
export const click = (
  b: BuildingJson,
  o: ToolOptions,
  cell: Cell,
  pending: PlaceJson | null,
  point: Spot = { x: cell.x + 0.5, y: cell.y + 0.5 },
  reach = 0,
): Outcome => {
  const first = placed(b, o, cell, pending, point, reach)
  const places = ['furniture', 'station', 'vent', 'sabotage', 'screen'].includes(o.tool)
  if (!places || landed(b, first, cell)) return first
  for (const near of cellsNear(cell, point, reach).slice(1)) {
    const outcome = placed(b, o, near, pending, point, reach)
    if (landed(b, outcome, near)) return outcome
  }
  return first
}

const placed = (b: BuildingJson, o: ToolOptions, cell: Cell, pending: PlaceJson | null, point: Spot, reach: number): Outcome => {
  if (o.tool === 'door') {
    const door = doorFor(b, point, { reach, points: existingPoints(b) })
    if (typeof door === 'string') return { json: b, status: door }
    return {
      json: { ...b, doors: [...b.doors, door] },
      selection: { type: 'door', index: b.doors.length },
      status: `Door added to ${door.room}`,
    }
  }
  const room = roomAt(b, cell.x, cell.y)
  if (o.tool === 'furniture') {
    const item = furnishingAt(o.model, o.turn, cell, b, ornamentSpot(b, point, reach), point)
    if (typeof item === 'string') return { json: b, status: item }
    if (b.furnishings.some((other) => isDuplicate(other, item)))
      return { json: b, status: 'Already something here: select it, or erase it first' }
    return { json: addFurnishing(b, item), selection: { type: 'furnishing', index: b.furnishings.length } }
  }
  if (o.tool === 'spawn') {
    if (!room) return { json: b, status: 'Click inside a room' }
    return { json: { ...b, spawnRoom: room }, status: `Spawn is now in ${room}` }
  }
  if (o.tool === 'camera') return hungCamera(b, point)
  if (o.tool === 'station' || o.tool === 'vent' || o.tool === 'sabotage' || o.tool === 'screen') {
    const place = placeOf(cell, o.tool === 'vent' ? 0 : o.turn)
    const stand = standingCell(place, o.tool !== 'vent')
    if (!roomAt(b, stand.x, stand.y)) return { json: b, status: 'The player stands in front of the prop: that cell must be inside a room' }
    if (placesOf(b).some((other) => samePlace(other, place)))
      return { json: b, status: 'Already something here: select it, or erase it first' }
    if (o.tool === 'vent') return { json: addVent(b, o.passage, place), status: `Vent added to passage ${o.passage}` }
    if (o.tool === 'screen')
      return {
        json: { ...b, screens: [...(b.screens ?? []), place] },
        selection: { type: 'screen', index: b.screens?.length ?? 0 },
        status: 'Screen added',
      }
    if (o.tool === 'sabotage') return { json: addSabotage(b, o.sabotage, place), status: `${o.sabotage} point added` }
    if (o.kind !== 'delivery') return { json: addTemplate(b, o.kind, [place]), status: `${o.kind} station added` }
    if (!pending) return { json: b, pending: place, status: 'Pick up point set: now click where the tray is delivered' }
    return { json: addTemplate(b, 'delivery', [pending, place]), pending: null, status: 'Delivery added' }
  }
  return { json: b }
}

export const erase = (b: BuildingJson, selection: Selection | null): Outcome =>
  selection ? { json: remove(b, selection), selection: null } : { json: b }
