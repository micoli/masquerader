import type { BuildingJson, FurnishingJson, PlaceJson } from '../../../src/shared/building/buildingSchema'
import type { SabotageKind, TaskKind } from '../../../src/shared/core/types'
import {
  addCorridor,
  addFurnishing,
  addRoom,
  addSabotage,
  addTemplate,
  addVent,
  contains,
  cornerAt,
  normalise,
  overlaps,
  placesOf,
  remove,
  roomAt,
  type Selection,
  samePlace,
} from './edits'
import { isOrnament, MODEL_SIZES } from './geometry'

export type Tool = 'select' | 'room' | 'corridor' | 'furniture' | 'station' | 'vent' | 'sabotage' | 'spawn' | 'erase'

export interface ToolOptions {
  tool: Tool
  model: string
  turn: number
  kind: TaskKind
  sabotage: SabotageKind
  passage: number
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

const footprint = (item: FurnishingJson) =>
  item.kind === 'furniture'
    ? { x: item.x, y: item.y, width: item.width ?? 1, height: item.height ?? 1 }
    : { x: item.x, y: item.y, width: 0.01, height: 0.01 }

const isDuplicate = (existing: FurnishingJson, item: FurnishingJson): boolean => {
  if (existing.kind === 'furniture' && item.kind === 'furniture') return overlaps(footprint(existing), footprint(item))
  return existing.kind === item.kind && existing.model === item.model && existing.x === item.x && existing.y === item.y
}

const furnishingAt = (model: string, turn: number, cell: Cell, b: BuildingJson): FurnishingJson | string => {
  if (!isOrnament(model)) {
    const [baseWidth, baseHeight] = MODEL_SIZES[model] ?? [1, 1]
    const [width, height] = turn % 2 ? [baseHeight, baseWidth] : [baseWidth, baseHeight]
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
  if (!model.startsWith('painting-')) return { kind: 'ornament', model, x: cell.x + 0.5, y: cell.y + 0.5, ...(turn && { turn }) }
  const room = roomAt(b, cell.x, cell.y)
  const r = room && b.rooms[room]
  if (!r) return 'Place a painting inside a room'
  if (cell.y === r.y) return { kind: 'ornament', model, x: cell.x + 0.5, y: r.y + 0.04, lift: 0.25 }
  if (cell.x === r.x) return { kind: 'ornament', model, x: r.x + 0.04, y: cell.y + 0.5, turn: 1, lift: 0.25 }
  return 'Paintings hang on the north or west wall: click the first row or column of the room'
}

export const drawRect = (b: BuildingJson, tool: 'room' | 'corridor', from: Cell, to: Cell): Outcome => {
  const rect = normalise(from, to)
  if (tool === 'corridor') {
    if (b.corridors.some((c) => contains(c, rect))) return { json: b, status: 'Corridor not added: it already exists' }
    return { json: addCorridor(b, rect), status: 'Corridor added' }
  }
  if (Object.values(b.rooms).some((r) => overlaps(r, rect))) return { json: b, status: 'Room not added: it overlaps another room' }
  let n = Object.keys(b.rooms).length + 1
  while (b.rooms[`room${n}`]) n++
  const name = window.prompt('Room name (letters and digits, for example "library")', `room${n}`)?.trim()
  if (!name || b.rooms[name]) return { json: b, status: 'Room not added: the name is empty or already taken' }
  return { json: addRoom(b, name, rect), selection: { type: 'room', name }, status: `Room ${name} added` }
}

export const click = (b: BuildingJson, o: ToolOptions, cell: Cell, pending: PlaceJson | null): Outcome => {
  const room = roomAt(b, cell.x, cell.y)
  if (o.tool === 'furniture') {
    const item = furnishingAt(o.model, o.turn, cell, b)
    if (typeof item === 'string') return { json: b, status: item }
    if (b.furnishings.some((other) => isDuplicate(other, item)))
      return { json: b, status: 'Already something here: select it, or erase it first' }
    return { json: addFurnishing(b, item), selection: { type: 'furnishing', index: b.furnishings.length } }
  }
  if (o.tool === 'spawn') {
    if (!room) return { json: b, status: 'Click inside a room' }
    return { json: { ...b, spawnRoom: room }, status: `Spawn is now in ${room}` }
  }
  if (o.tool === 'station' || o.tool === 'vent' || o.tool === 'sabotage') {
    if (!room) return { json: b, status: 'Click inside a room' }
    const place = cornerAt(b, room, cell.x, cell.y)
    if (placesOf(b).some((other) => samePlace(other, place))) {
      return { json: b, status: 'This corner is already used: pick another corner or room' }
    }
    if (o.tool === 'vent') return { json: addVent(b, o.passage, place), status: `Vent added to passage ${o.passage}` }
    if (o.tool === 'sabotage') return { json: addSabotage(b, o.sabotage, place), status: `${o.sabotage} point added` }
    if (o.kind !== 'delivery') return { json: addTemplate(b, o.kind, [place]), status: `${o.kind} station added` }
    if (!pending) return { json: b, pending: place, status: 'Pick up point set: now click where the tray is delivered' }
    return { json: addTemplate(b, 'delivery', [pending, place]), pending: null, status: 'Delivery added' }
  }
  return { json: b }
}

export const erase = (b: BuildingJson, selection: Selection | null): Outcome =>
  selection ? { json: remove(b, selection), selection: null } : { json: b }
