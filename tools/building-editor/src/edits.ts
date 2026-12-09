import type { BuildingJson, FurnishingJson, PlaceJson } from '../../../src/shared/buildingSchema'
import type { Rect } from '../../../src/shared/furnish'
import type { SabotageKind, TaskKind } from '../../../src/shared/types'

export type Selection =
  | { type: 'room'; name: string }
  | { type: 'corridor'; index: number }
  | { type: 'furnishing'; index: number }
  | { type: 'station'; template: number; step: number }
  | { type: 'vent'; passage: number; index: number }
  | { type: 'sabotage'; kind: SabotageKind; index: number }

export const sameSelection = (a: Selection | null, b: Selection | null): boolean =>
  !!a && !!b && JSON.stringify(a) === JSON.stringify(b)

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
  sabotage: { ...b.sabotage, [kind]: [...b.sabotage[kind], place] },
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
  return { ...b, sabotage: { ...b.sabotage, [s.kind]: without(b.sabotage[s.kind], s.index) } }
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
    sabotage: { lights: b.sabotage.lights.map(swap), boiler: b.sabotage.boiler.map(swap) },
  }
}

export const blankBuilding = (id: string): BuildingJson => ({
  id,
  width: 30,
  height: 20,
  spawnRoom: 'hall',
  rooms: { hall: { x: 8, y: 6, width: 12, height: 8 } },
  corridors: [],
  templates: [],
  passages: [],
  sabotage: { lights: [], boiler: [] },
  furnishings: [],
})
