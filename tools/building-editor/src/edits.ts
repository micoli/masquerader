import type {
  BuildingJson,
  CameraJson,
  DoorJson,
  FurnishingJson,
  PlaceJson,
  PlayerRange,
  ShapeJson,
  Skins,
} from '../../../src/shared/building/buildingSchema'
import { type Area, frontOf, isSideways, QUARTER_TURN, type Rect, wrapTurn } from '../../../src/shared/building/furnish'
import { contains as areaContains, areaOf, isPolygonJson } from '../../../src/shared/building/geometry'
import { wallNear } from '../../../src/shared/building/hangings'
import { distanceToSegment, edgesOf } from '../../../src/shared/building/walls'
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
  | { type: 'door'; index: number }
  | { type: 'camera'; index: number }
  | { type: 'screen'; index: number }

export const sameSelection = (a: Selection | null, b: Selection | null): boolean => !!a && !!b && JSON.stringify(a) === JSON.stringify(b)

export const roomsOf = (b: BuildingJson): Record<string, Area> =>
  Object.fromEntries(Object.entries(b.rooms).map(([name, shape]) => [name, areaOf(shape)]))

export const corridorsOf = (b: BuildingJson): Area[] => b.corridors.map(areaOf)

export const roomAt = (b: BuildingJson, x: number, y: number): string | undefined =>
  Object.entries(roomsOf(b)).find(([, r]) => areaContains(r, x + 0.5, y + 0.5))?.[0]

export const placeOf = (cell: { x: number; y: number }, turn = 0): PlaceJson => ({ x: cell.x, y: cell.y, ...(turn && { turn }) })

// The cell a player stands on to use the prop: the one in front of it.
export const standingCell = (place: PlaceJson, withDirection = true): { x: number; y: number } => {
  const front = withDirection ? frontOf(place.turn) : { x: 0, y: 0 }
  return { x: place.x + front.x, y: place.y + front.y }
}

// The rectangle between two points, at least one cell on each side.
export const spanned = (a: Spot, b: Spot): Rect => {
  const [[ax, ay], [bx, by]] = [settled(a), settled(b)]
  return {
    x: Math.min(ax, bx),
    y: Math.min(ay, by),
    width: Math.max(1, Math.abs(bx - ax)),
    height: Math.max(1, Math.abs(by - ay)),
  }
}

export const normalise = (a: { x: number; y: number }, b: { x: number; y: number }): Rect => ({
  x: Math.min(a.x, b.x),
  y: Math.min(a.y, b.y),
  width: Math.abs(a.x - b.x) + 1,
  height: Math.abs(a.y - b.y) + 1,
})

const inside = (r: Area, x: number, y: number) => areaContains(r, x, y)

export const shiftShape = (shape: ShapeJson, dx: number, dy: number): ShapeJson =>
  isPolygonJson(shape)
    ? { ...shape, points: shape.points.map(([x, y]) => [x + dx, y + dy]) }
    : { ...shape, x: shape.x + dx, y: shape.y + dy }

export interface Handle {
  west: boolean
  east: boolean
  north: boolean
  south: boolean
}

export const rectAt = (b: BuildingJson, s: Selection | null): Rect | undefined => {
  const shape = s?.type === 'room' ? b.rooms[s.name] : s?.type === 'corridor' ? b.corridors[s.index] : undefined
  return shape && !isPolygonJson(shape) ? shape : undefined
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

// The rectangle once the grabbed edges lie on a point of the map; it keeps at least one cell on each side.
export const resized = (r: Rect, handle: Handle, to: { x: number; y: number }): Rect => {
  const right = r.x + r.width
  const bottom = r.y + r.height
  const left = handle.west ? Math.min(to.x, right - 1) : r.x
  const top = handle.north ? Math.min(to.y, bottom - 1) : r.y
  const farX = handle.east ? Math.max(to.x, r.x + 1) : right
  const farY = handle.south ? Math.max(to.y, r.y + 1) : bottom
  return { x: left, y: top, width: farX - left, height: farY - top }
}

export const overlaps = (a: Rect, b: Rect): boolean =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height

export const contains = (outer: Rect, inner: Rect): boolean =>
  inner.x >= outer.x &&
  inner.y >= outer.y &&
  inner.x + inner.width <= outer.x + outer.width &&
  inner.y + inner.height <= outer.y + outer.height

// Whether two props stand on a part of the same cell.
export const samePlace = (a: PlaceJson, b: PlaceJson): boolean => Math.abs(a.x - b.x) < 1 && Math.abs(a.y - b.y) < 1

export const placesOf = (b: BuildingJson): PlaceJson[] => [
  ...b.templates.flatMap((t) => t.stations),
  ...b.passages.flat(),
  ...Object.values(b.sabotage).flat(),
  ...(b.screens ?? []),
]

// A point of the map; an exact one sits on a point that already exists and is kept as it is, an aligned axis lies on the coordinate of one.
export interface Spot {
  x: number
  y: number
  exact?: boolean
  aligned?: { x?: boolean; y?: boolean }
}

export const snapHalf = (n: number): number => Math.round(n * 2) / 2

export const settled = (spot: Spot): [number, number] => [
  spot.exact || spot.aligned?.x ? spot.x : snapHalf(spot.x),
  spot.exact || spot.aligned?.y ? spot.y : snapHalf(spot.y),
]

export const shapeAt = (b: BuildingJson, s: Selection | null): ShapeJson | undefined =>
  s?.type === 'room' ? b.rooms[s.name] : s?.type === 'corridor' ? b.corridors[s.index] : undefined

export const pointsOfShape = (shape: ShapeJson): [number, number][] =>
  isPolygonJson(shape)
    ? shape.points
    : [
        [shape.x, shape.y],
        [shape.x + shape.width, shape.y],
        [shape.x + shape.width, shape.y + shape.height],
        [shape.x, shape.y + shape.height],
      ]

// Once one room or corridor is a polygon, every one is.
export const allPolygons = (b: BuildingJson): BuildingJson => {
  const shapes = [...Object.values(b.rooms), ...b.corridors]
  if (!shapes.some(isPolygonJson) || shapes.every(isPolygonJson)) return b
  const polygon = (shape: ShapeJson): ShapeJson => (isPolygonJson(shape) ? shape : withSkins({ points: pointsOfShape(shape) }, shape))
  return {
    ...b,
    rooms: Object.fromEntries(Object.entries(b.rooms).map(([name, shape]) => [name, polygon(shape)])),
    corridors: b.corridors.map(polygon),
  }
}

export const withSkins = (shape: ShapeJson, { floor, walls }: Skins): ShapeJson => {
  const { floor: _floor, walls: _walls, ...bare } = shape
  return { ...bare, ...(floor && { floor }), ...(walls && { walls }) }
}

const replaceShape = (b: BuildingJson, s: Selection, shape: ShapeJson): BuildingJson => {
  if (s.type === 'room') return { ...b, rooms: { ...b.rooms, [s.name]: shape } }
  if (s.type === 'corridor') return { ...b, corridors: b.corridors.map((c, i) => (i === s.index ? shape : c)) }
  return b
}

export const withEnabled = ({ enabled: _, ...rest }: BuildingJson, enabled: boolean): BuildingJson =>
  enabled ? rest : { ...rest, enabled }

export const withPlayers = ({ players: _, ...rest }: BuildingJson, players: PlayerRange | undefined): BuildingJson =>
  players ? { ...rest, players } : rest

// A reshaped room or corridor keeps its floor and walls.
export const withShape = (b: BuildingJson, s: Selection, shape: ShapeJson): BuildingJson =>
  replaceShape(b, s, withSkins(shape, shapeAt(b, s) ?? {}))

export const retextured = (b: BuildingJson, s: Selection, skins: Skins): BuildingJson => {
  const shape = shapeAt(b, s)
  if (!shape) return b
  return replaceShape(b, s, withSkins(shape, { floor: shape.floor, walls: shape.walls, ...skins }))
}

const VERTEX_REACH = 0.4

export const vertexAt = (shape: ShapeJson, p: Spot): number =>
  pointsOfShape(shape).findIndex(([x, y]) => Math.hypot(x - p.x, y - p.y) <= VERTEX_REACH)

// The edge whose middle is under the point, to insert a vertex in.
export const edgeAt = (shape: ShapeJson, p: Spot): number => {
  const points = pointsOfShape(shape)
  return points.findIndex(([x, y], i) => {
    const [nx, ny] = points[(i + 1) % points.length]!
    return Math.hypot((x + nx) / 2 - p.x, (y + ny) / 2 - p.y) <= VERTEX_REACH
  })
}

export const withVertex = (shape: ShapeJson, index: number, to: Spot): ShapeJson => ({
  points: pointsOfShape(shape).map((point, i) => (i === index ? settled(to) : point)),
})

export const withInsertedVertex = (shape: ShapeJson, edge: number, at: Spot): ShapeJson => {
  const points = [...pointsOfShape(shape)]
  points.splice(edge + 1, 0, settled(at))
  return { points }
}

export const withoutVertex = (shape: ShapeJson, index: number): ShapeJson => {
  const points = pointsOfShape(shape)
  return points.length > 3 ? { points: points.filter((_, i) => i !== index) } : shape
}

const sameLine = (a: DoorJson, b: DoorJson) =>
  a.room === b.room &&
  ((a.from[0] === a.to[0] && b.from[0] === b.to[0] && a.from[0] === b.from[0]) ||
    (a.from[1] === a.to[1] && b.from[1] === b.to[1] && a.from[1] === b.from[1]))

const span = (door: DoorJson) => [
  Math.min(door.from[0] + door.from[1], door.to[0] + door.to[1]),
  Math.max(door.from[0] + door.from[1], door.to[0] + door.to[1]),
]

const doorStart = (
  along: number,
  side: { x: number; y: number },
  horizontal: boolean,
  { reach, points }: { reach: number; points: [number, number][] },
): number => {
  const ideal = along - 0.5
  const stops = points
    .filter(([x, y]) => Math.abs(horizontal ? y - side.y : x - side.x) <= 0.011)
    .flatMap(([x, y]) => (horizontal ? [x, x - 1] : [y, y - 1]))
    .filter((start) => Math.abs(start - ideal) <= reach)
    .sort((p, q) => Math.abs(p - ideal) - Math.abs(q - ideal))
  return stops[0] ?? snapHalf(ideal)
}

const OBLIQUE_TOLERANCE = 0.02
// A hair over a cell, so that rounding the ends to a hundredth never leaves the door shorter than one.
const OBLIQUE_DOOR = 1.02

// A one cell door on an oblique side: its ends lie on the side, rounded to a hundredth of a cell.
const obliqueDoorFor = (
  room: string,
  a: { x: number; y: number },
  end: { x: number; y: number },
  p: Spot,
): { room: string; from: [number, number]; to: [number, number]; gap: number } | null => {
  const length = Math.hypot(end.x - a.x, end.y - a.y)
  if (length < OBLIQUE_DOOR) return null
  const direction = { x: (end.x - a.x) / length, y: (end.y - a.y) / length }
  const along = (p.x - a.x) * direction.x + (p.y - a.y) * direction.y
  const gap = Math.abs((p.x - a.x) * direction.y - (p.y - a.y) * direction.x)
  if (along < -0.5 || along > length + 0.5) return null
  const start = Math.max(0, Math.min(along - OBLIQUE_DOOR / 2, length - OBLIQUE_DOOR))
  const at = (distance: number): [number, number] => [
    Math.round((a.x + direction.x * distance) * 100) / 100,
    Math.round((a.y + direction.y * distance) * 100) / 100,
  ]
  return { room, from: at(start), to: at(start + OBLIQUE_DOOR), gap }
}

const overlapsOnSide = (door: DoorJson, other: DoorJson): boolean => {
  if (door.room !== other.room) return false
  const length = Math.hypot(door.to[0] - door.from[0], door.to[1] - door.from[1])
  const direction = { x: (door.to[0] - door.from[0]) / length, y: (door.to[1] - door.from[1]) / length }
  const along = ([x, y]: [number, number]) => (x - door.from[0]) * direction.x + (y - door.from[1]) * direction.y
  const across = ([x, y]: [number, number]) => Math.abs((x - door.from[0]) * direction.y - (y - door.from[1]) * direction.x)
  if (across(other.from) > OBLIQUE_TOLERANCE || across(other.to) > OBLIQUE_TOLERANCE) return false
  const [low, high] = [along(other.from), along(other.to)].sort((p, q) => p - q)
  return low! < length - OBLIQUE_TOLERANCE && high! > OBLIQUE_TOLERANCE
}

// A one cell door on the side of a room nearest to the point, or why there is none. With a magnet, the door is centred
// on the point and lines up with a point lying on its side (the corner of a corridor, another door) when one is within reach, else
// it rests on the half cell; without, it takes the cell under the point. On an oblique side the door is centred on the point.
// The side may be shared with another room: the door then opens the wall between them.
export const doorFor = (b: BuildingJson, p: Spot, magnet?: { reach: number; points: [number, number][] }): DoorJson | string => {
  const reach = 0.75
  let best: { room: string; from: [number, number]; to: [number, number]; gap: number } | null = null
  Object.entries(b.rooms).forEach(([room, shape]) => {
    edgesOf(areaOf(shape)).forEach(({ a, b: end }) => {
      const horizontal = a.y === end.y
      if (!horizontal && a.x !== end.x) {
        const oblique = obliqueDoorFor(room, a, end, p)
        if (oblique && oblique.gap <= reach && (!best || best.gap > oblique.gap)) best = oblique
        return
      }
      const low = Math.min(horizontal ? a.x : a.y, horizontal ? end.x : end.y)
      const high = Math.max(horizontal ? a.x : a.y, horizontal ? end.x : end.y)
      if (high - low < 1) return
      const gap = horizontal ? Math.abs(p.y - a.y) : Math.abs(p.x - a.x)
      const along = horizontal ? p.x : p.y
      if (gap > reach || along < low - 0.5 || along > high + 0.5 || (best && best.gap <= gap)) return
      const start = Math.max(low, Math.min(magnet ? doorStart(along, a, horizontal, magnet) : Math.floor(along), high - 1))
      best = horizontal ? { room, from: [start, a.y], to: [start + 1, a.y], gap } : { room, from: [a.x, start], to: [a.x, start + 1], gap }
    })
  })
  if (!best) return 'Click next to a side of a room, where it meets a corridor or another room'
  const { room, from, to } = best as { room: string; from: [number, number]; to: [number, number] }
  const door = { room, from, to }
  const [low, high] = span(door)
  if (b.doors.some((other) => sameLine(other, door) && span(other)[0]! < high! && span(other)[1]! > low!)) return 'Already a door here'
  if (b.doors.some((other) => overlapsOnSide(door, other) && door.from[0] !== door.to[0] && door.from[1] !== door.to[1]))
    return 'Already a door here'
  return door
}

export const doorNear = (b: BuildingJson, p: Spot, reach = 0.6): number =>
  b.doors.findLastIndex(({ from, to }) => distanceToSegment({ a: { x: from[0], y: from[1] }, b: { x: to[0], y: to[1] } }, p) <= reach)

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
    const furnishings = b.furnishings.filter((item) => item.kind !== 'hanging' || item.room !== s.name)
    const cameras = b.cameras?.filter((camera) => camera.room !== s.name)
    return { ...b, rooms, doors: b.doors.filter((door) => door.room !== s.name), furnishings, ...(cameras && { cameras }) }
  }
  if (s.type === 'door') return { ...b, doors: without(b.doors, s.index) }
  if (s.type === 'camera') return { ...b, cameras: without(b.cameras ?? [], s.index) }
  if (s.type === 'screen') return { ...b, screens: without(b.screens ?? [], s.index) }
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

export const renameRoom = (b: BuildingJson, from: string, to: string): BuildingJson => {
  if (!to || to === from || b.rooms[to]) return b
  return {
    ...b,
    rooms: Object.fromEntries(Object.entries(b.rooms).map(([name, r]) => [name === from ? to : name, r])),
    spawnRoom: b.spawnRoom === from ? to : b.spawnRoom,
    doors: b.doors.map((door) => (door.room === from ? { ...door, room: to } : door)),
    furnishings: b.furnishings.map((item) => (item.kind === 'hanging' && item.room === from ? { ...item, room: to } : item)),
    ...(b.cameras && { cameras: b.cameras.map((camera) => (camera.room === from ? { ...camera, room: to } : camera)) }),
  }
}

export const blankBuilding = (id: string): BuildingJson => ({
  id,
  width: 30,
  height: 20,
  spawnRoom: 'hall',
  universe: 'historical',
  wallSkin: 'plaster',
  icon: "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect x='6' y='6' width='20' height='20' rx='2' fill='%23c9b79c'/%3E%3C/svg%3E",
  rooms: { hall: { x: 8, y: 6, width: 12, height: 8 } },
  corridors: [],
  doors: [],
  templates: [],
  passages: [],
  sabotage: { lights: [], boiler: [], communications: [] },
  furnishings: [],
})

const hundredth = (n: number) => Math.round(n * 100) / 100

export const shiftedItem = (item: FurnishingJson, dx: number, dy: number): FurnishingJson => {
  if (item.kind === 'hanging') return { ...item, at: [hundredth(item.at[0] + dx), hundredth(item.at[1] + dy)] }
  return { ...item, x: item.x + dx, y: item.y + dy }
}

export const replacePlace = (b: BuildingJson, s: Selection, place: PlaceJson): BuildingJson => {
  if (s.type === 'station') {
    const templates = b.templates.map((t, i) =>
      i === s.template ? { ...t, stations: t.stations.map((p, step) => (step === s.step ? place : p)) } : t,
    )
    return { ...b, templates }
  }
  if (s.type === 'vent') {
    return { ...b, passages: b.passages.map((vents, i) => (i === s.passage ? vents.map((p, k) => (k === s.index ? place : p)) : vents)) }
  }
  if (s.type === 'screen') return { ...b, screens: (b.screens ?? []).map((p, k) => (k === s.index ? place : p)) }
  if (s.type === 'sabotage') {
    return { ...b, sabotage: { ...b.sabotage, [s.kind]: pointsOf(b, s.kind).map((p, k) => (k === s.index ? place : p)) } }
  }
  return b
}

export const standingOf = (place: PlaceJson, withDirection: boolean) => {
  const front = withDirection ? frontOf(place.turn) : { x: 0, y: 0 }
  return { x: place.x + front.x, y: place.y + front.y }
}

export const mapPlaces = (b: BuildingJson, fn: (place: PlaceJson, withDirection: boolean) => PlaceJson): BuildingJson => ({
  ...b,
  templates: b.templates.map((template) => ({ ...template, stations: template.stations.map((place) => fn(place, true)) })),
  passages: b.passages.map((passage) => passage.map((place) => fn(place, false))),
  sabotage: Object.fromEntries(
    Object.entries(b.sabotage).map(([kind, places]) => [kind, places.map((place) => fn(place, true))]),
  ) as BuildingJson['sabotage'],
  ...(b.screens && { screens: b.screens.map((place) => fn(place, true)) }),
})

export const updateCamera = (b: BuildingJson, index: number, changes: Partial<CameraJson>): BuildingJson => ({
  ...b,
  cameras: (b.cameras ?? []).map((camera, i) => (i === index ? { ...camera, ...changes } : camera)),
})

// A camera stays on a wall: it goes to the one nearest to where it is moved.
const movedCamera = (b: BuildingJson, index: number, dx: number, dy: number): BuildingJson => {
  const camera = b.cameras?.[index]
  if (!camera) return b
  const wall = wallNear(b.rooms, { x: camera.at[0] + dx, y: camera.at[1] + dy }, Number.POSITIVE_INFINITY)
  return wall ? updateCamera(b, index, { room: wall.room, at: wall.at }) : b
}

// Moves the selection; what a room holds moves by whole cells.
export const move = (b: BuildingJson, s: Selection, dx: number, dy: number): BuildingJson => {
  if (s.type === 'camera') return movedCamera(b, s.index, dx, dy)
  if (s.type === 'furnishing') {
    return { ...b, furnishings: b.furnishings.map((item, i) => (i === s.index ? shiftedItem(item, dx, dy) : item)) }
  }
  if (s.type === 'corridor') {
    return { ...b, corridors: b.corridors.map((c, i) => (i === s.index ? shiftShape(c, dx, dy) : c)) }
  }
  if (s.type === 'room') {
    const room = areaOf(b.rooms[s.name]!)
    const moved = shiftShape(b.rooms[s.name]!, dx, dy)
    const [cx, cy] = [Math.round(room.x + dx) - Math.round(room.x), Math.round(room.y + dy) - Math.round(room.y)]
    const furnishings = b.furnishings.map((item) => {
      if (item.kind === 'hanging') return item.room === s.name ? shiftedItem(item, dx, dy) : item
      return inside(room, item.x, item.y) ? shiftedItem(item, cx, cy) : item
    })
    const carried = mapPlaces(b, (place, withDirection) => {
      const stand = standingOf(place, withDirection)
      return areaContains(room, stand.x + 0.5, stand.y + 0.5) ? { ...place, x: place.x + cx, y: place.y + cy } : place
    })
    const doors = b.doors.map((door) =>
      door.room === s.name
        ? {
            ...door,
            from: [door.from[0] + dx, door.from[1] + dy] as [number, number],
            to: [door.to[0] + dx, door.to[1] + dy] as [number, number],
          }
        : door,
    )
    return {
      ...b,
      rooms: { ...b.rooms, [s.name]: moved },
      furnishings,
      doors,
      templates: carried.templates,
      passages: carried.passages,
      sabotage: carried.sabotage,
      ...(carried.screens && { screens: carried.screens }),
      ...(b.cameras && {
        cameras: b.cameras.map((camera) =>
          camera.room === s.name
            ? { ...camera, at: [hundredth(camera.at[0] + dx), hundredth(camera.at[1] + dy)] as [number, number] }
            : camera,
        ),
      }),
    }
  }
  const place = placeAtSelection(b, s)
  return place ? replacePlace(b, s, { ...place, x: place.x + dx, y: place.y + dy }) : b
}

export const placeAtSelection = (b: BuildingJson, s: Selection): PlaceJson | undefined => {
  if (s.type === 'station') return b.templates[s.template]?.stations[s.step]
  if (s.type === 'vent') return b.passages[s.passage]?.[s.index]
  if (s.type === 'sabotage') return pointsOf(b, s.kind)[s.index]
  if (s.type === 'screen') return b.screens?.[s.index]
  return undefined
}

// A quarter turn of a station or sabotage prop.
export const turnPlace = (b: BuildingJson, s: Selection): BuildingJson => {
  if (s.type === 'camera') {
    const turn = b.cameras?.[s.index]?.turn
    return turn === undefined ? b : updateCamera(b, s.index, { turn: wrapTurn(turn + QUARTER_TURN) })
  }
  const place = placeAtSelection(b, s)
  if (!place || s.type === 'vent') return b
  const turn = wrapTurn((place.turn ?? 0) + QUARTER_TURN)
  return replacePlace(b, s, { ...place, turn: turn || undefined })
}

// A furnishing facing a given way; a furniture footprint turns with its model, around its top-left cell.
export const turned = (b: BuildingJson, index: number, turn: number): BuildingJson => {
  const item = b.furnishings[index]
  if (!item || item.kind === 'hanging') return b
  if (item.kind === 'ornament' || isSideways(item.turn) === isSideways(turn)) return updateFurnishing(b, index, { turn })
  return updateFurnishing(b, index, { turn, width: item.height ?? 1, height: item.width ?? 1 })
}

export const rotate = (b: BuildingJson, index: number): BuildingJson => {
  const item = b.furnishings[index]
  if (!item) return b
  if (item.kind === 'hanging') return updateFurnishing(b, index, { side: item.side === 'in' ? 'out' : 'in' })
  return turned(b, index, wrapTurn((item.turn ?? 0) + QUARTER_TURN))
}
