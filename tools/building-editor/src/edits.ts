import type { BuildingJson, FurnishingJson, PlaceJson } from '../../../src/shared/building/buildingSchema'
import type { Rect } from '../../../src/shared/building/furnish'
import type { SabotageKind, TaskKind } from '../../../src/shared/core/types'

export const SABOTAGE_KINDS: SabotageKind[] = ['lights', 'boiler', 'communications']

export const SABOTAGE_MARKS: Record<SabotageKind, string> = { lights: 'L', boiler: 'B', communications: 'C' }

const pointsOf = (b: BuildingJson, kind: SabotageKind): PlaceJson[] => b.sabotage[kind] ?? []

export type Selection =
  | { type: 'room'; name: string }
  | { type: 'corridor'; index: number }
  | { type: 'furnishing'; index: number }
  | { type: 'station'; template: number; step: number }
  | { type: 'vent'; passage: number; index: number }
  | { type: 'sabotage'; kind: SabotageKind; index: number }

export const sameSelection = (a: Selection | null, b: Selection | null): boolean => !!a && !!b && JSON.stringify(a) === JSON.stringify(b)

export const roomAt = (b: BuildingJson, x: number, y: number): string | undefined =>
  Object.entries(b.rooms).find(([, r]) => x >= r.x && x < r.x + r.width && y >= r.y && y < r.y + r.height)?.[0]

export const cornerAt = (b: BuildingJson, room: string, x: number, y: number): PlaceJson => {
  const r = b.rooms[room]!
  return { room, ...(x + 0.5 > r.x + r.width / 2 && { right: true }), ...(y + 0.5 > r.y + r.height / 2 && { bottom: true }) }
}

export const normalise = (a: { x: number; y: number }, b: { x: number; y: number }): Rect => ({
  x: Math.min(a.x, b.x),
  y: Math.min(a.y, b.y),
  width: Math.abs(a.x - b.x) + 1,
  height: Math.abs(a.y - b.y) + 1,
})

const inside = (r: Rect, x: number, y: number) => x >= r.x && x < r.x + r.width && y >= r.y && y < r.y + r.height

export interface Handle {
  west: boolean
  east: boolean
  north: boolean
  south: boolean
}

export const rectAt = (b: BuildingJson, s: Selection | null): Rect | undefined => {
  if (s?.type === 'room') return b.rooms[s.name]
  if (s?.type === 'corridor') return b.corridors[s.index]
  return undefined
}

// The edges of a rectangle a cell grabs: only the border cells, and never across a side that is one cell thick.
export const handleAt = (r: Rect, cell: { x: number; y: number }): Handle | null => {
  if (!inside(r, cell.x, cell.y)) return null
  const handle = {
    west: r.width > 1 && cell.x === r.x,
    east: r.width > 1 && cell.x === r.x + r.width - 1,
    north: r.height > 1 && cell.y === r.y,
    south: r.height > 1 && cell.y === r.y + r.height - 1,
  }
  return Object.values(handle).some(Boolean) ? handle : null
}

// The rectangle once the grabbed edges follow the cell; it keeps at least one cell on each side.
export const resized = (r: Rect, handle: Handle, cell: { x: number; y: number }): Rect => {
  const right = r.x + r.width
  const bottom = r.y + r.height
  const left = Math.max(0, handle.west ? Math.min(cell.x, right - 1) : r.x)
  const top = Math.max(0, handle.north ? Math.min(cell.y, bottom - 1) : r.y)
  const farX = handle.east ? Math.max(cell.x + 1, r.x + 1) : right
  const farY = handle.south ? Math.max(cell.y + 1, r.y + 1) : bottom
  return { x: left, y: top, width: farX - left, height: farY - top }
}

export const overlaps = (a: Rect, b: Rect): boolean =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height

export const contains = (outer: Rect, inner: Rect): boolean =>
  inner.x >= outer.x &&
  inner.y >= outer.y &&
  inner.x + inner.width <= outer.x + outer.width &&
  inner.y + inner.height <= outer.y + outer.height

export const samePlace = (a: PlaceJson, b: PlaceJson): boolean => a.room === b.room && !!a.right === !!b.right && !!a.bottom === !!b.bottom

export const placesOf = (b: BuildingJson): PlaceJson[] => [
  ...b.templates.flatMap((t) => t.stations),
  ...b.passages.flat(),
  ...Object.values(b.sabotage).flat(),
]

export const addRoom = (b: BuildingJson, name: string, rect: Rect): BuildingJson => ({
  ...b,
  rooms: { ...b.rooms, [name]: rect },
})

export const addCorridor = (b: BuildingJson, rect: Rect): BuildingJson => ({ ...b, corridors: [...b.corridors, rect] })

export const addFurnishing = (b: BuildingJson, item: FurnishingJson): BuildingJson => ({
  ...b,
  furnishings: [...b.furnishings, item],
})

export const addTemplate = (b: BuildingJson, kind: TaskKind, stations: PlaceJson[]): BuildingJson => ({
  ...b,
  templates: [...b.templates, { kind, stations }],
})

export const addVent = (b: BuildingJson, passage: number, place: PlaceJson): BuildingJson => {
  const passages = b.passages.map((vents) => [...vents])
  while (passages.length <= passage) passages.push([])
  passages[passage]!.push(place)
  return { ...b, passages }
}

export const addSabotage = (b: BuildingJson, kind: SabotageKind, place: PlaceJson): BuildingJson => ({
  ...b,
  sabotage: { ...b.sabotage, [kind]: [...pointsOf(b, kind), place] },
})

const without = <T>(items: T[], index: number) => items.filter((_, i) => i !== index)

export const remove = (b: BuildingJson, s: Selection): BuildingJson => {
  if (s.type === 'room') {
    const { [s.name]: _, ...rooms } = b.rooms
    return { ...b, rooms }
  }
  if (s.type === 'corridor') return { ...b, corridors: without(b.corridors, s.index) }
  if (s.type === 'furnishing') return { ...b, furnishings: without(b.furnishings, s.index) }
  if (s.type === 'station') {
    const template = b.templates[s.template]!
    if (template.stations.length > 1) {
      const templates = b.templates.map((t, i) => (i === s.template ? { ...t, stations: without(t.stations, s.step) } : t))
      return { ...b, templates }
    }
    return { ...b, templates: without(b.templates, s.template) }
  }
  if (s.type === 'vent') {
    const passages = b.passages.map((vents, i) => (i === s.passage ? without(vents, s.index) : vents)).filter((v) => v.length)
    return { ...b, passages }
  }
  return { ...b, sabotage: { ...b.sabotage, [s.kind]: without(pointsOf(b, s.kind), s.index) } }
}

export const updateFurnishing = (b: BuildingJson, index: number, changes: Partial<FurnishingJson>): BuildingJson => ({
  ...b,
  furnishings: b.furnishings.map((item, i) => (i === index ? ({ ...item, ...changes } as FurnishingJson) : item)),
})

export const updateRect = (b: BuildingJson, s: Selection, rect: Rect): BuildingJson => {
  if (s.type === 'room') return { ...b, rooms: { ...b.rooms, [s.name]: rect } }
  if (s.type === 'corridor') return { ...b, corridors: b.corridors.map((c, i) => (i === s.index ? rect : c)) }
  return b
}

export const renameRoom = (b: BuildingJson, from: string, to: string): BuildingJson => {
  if (!to || to === from || b.rooms[to]) return b
  const swap = (p: PlaceJson): PlaceJson => (p.room === from ? { ...p, room: to } : p)
  return {
    ...b,
    rooms: Object.fromEntries(Object.entries(b.rooms).map(([name, r]) => [name === from ? to : name, r])),
    spawnRoom: b.spawnRoom === from ? to : b.spawnRoom,
    templates: b.templates.map((t) => ({ ...t, stations: t.stations.map(swap) })),
    passages: b.passages.map((vents) => vents.map(swap)),
    sabotage: {
      lights: b.sabotage.lights.map(swap),
      boiler: b.sabotage.boiler.map(swap),
      communications: pointsOf(b, 'communications').map(swap),
    },
  }
}

export const blankBuilding = (id: string): BuildingJson => ({
  id,
  width: 30,
  height: 20,
  spawnRoom: 'hall',
  wallSkin: 'plaster',
  icon: "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect x='6' y='6' width='20' height='20' rx='2' fill='%23c9b79c'/%3E%3C/svg%3E",
  rooms: { hall: { x: 8, y: 6, width: 12, height: 8 } },
  corridors: [],
  templates: [],
  passages: [],
  sabotage: { lights: [], boiler: [], communications: [] },
  furnishings: [],
})

const shifted = (item: FurnishingJson, dx: number, dy: number): FurnishingJson => ({ ...item, x: item.x + dx, y: item.y + dy })

const replacePlace = (b: BuildingJson, s: Selection, place: PlaceJson): BuildingJson => {
  if (s.type === 'station') {
    const templates = b.templates.map((t, i) =>
      i === s.template ? { ...t, stations: t.stations.map((p, step) => (step === s.step ? place : p)) } : t,
    )
    return { ...b, templates }
  }
  if (s.type === 'vent') {
    return { ...b, passages: b.passages.map((vents, i) => (i === s.passage ? vents.map((p, k) => (k === s.index ? place : p)) : vents)) }
  }
  if (s.type === 'sabotage') {
    return { ...b, sabotage: { ...b.sabotage, [s.kind]: pointsOf(b, s.kind).map((p, k) => (k === s.index ? place : p)) } }
  }
  return b
}

// Moves the selection by a number of cells; points that sit in a room corner land in the corner nearest to the target cell.
export const move = (b: BuildingJson, s: Selection, dx: number, dy: number, target?: { x: number; y: number }): BuildingJson => {
  if (s.type === 'furnishing') {
    return { ...b, furnishings: b.furnishings.map((item, i) => (i === s.index ? shifted(item, dx, dy) : item)) }
  }
  if (s.type === 'corridor') {
    return { ...b, corridors: b.corridors.map((c, i) => (i === s.index ? { ...c, x: c.x + dx, y: c.y + dy } : c)) }
  }
  if (s.type === 'room') {
    const room = b.rooms[s.name]!
    const moved = { ...room, x: room.x + dx, y: room.y + dy }
    const furnishings = b.furnishings.map((item) => (inside(room, item.x, item.y) ? shifted(item, dx, dy) : item))
    return { ...b, rooms: { ...b.rooms, [s.name]: moved }, furnishings }
  }
  const room = target && roomAt(b, target.x, target.y)
  if (!target || !room) return b
  return replacePlace(b, s, cornerAt(b, room, target.x, target.y))
}

// A quarter turn; a furniture footprint turns with its model, around its top-left cell.
export const rotate = (b: BuildingJson, index: number): BuildingJson => {
  const item = b.furnishings[index]
  if (!item) return b
  const turn = ((item.turn ?? 0) + 1) % 4
  if (item.kind === 'ornament') return updateFurnishing(b, index, { turn })
  return updateFurnishing(b, index, { turn, width: item.height ?? 1, height: item.width ?? 1 })
}
