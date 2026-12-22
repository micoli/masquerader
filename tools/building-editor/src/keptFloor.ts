import type { BuildingJson, ShapeJson } from '../../../src/shared/building/buildingSchema'
import type { Rect } from '../../../src/shared/building/furnish'
import { isPolygonJson } from '../../../src/shared/building/geometry'
import { distanceToSegment, THICK_HALF } from '../../../src/shared/building/walls'
import { pointsOfShape, withSkins } from './edits'

type Point = [number, number]
type Side = 'west' | 'east' | 'north' | 'south'
type Growth = Record<Side, number>

interface Turned {
  key: string
  room: boolean
  rect: Rect
}

const SIDES: Side[] = ['west', 'east', 'north', 'south']
const OPPOSITE: Record<Side, Side> = { west: 'east', east: 'west', north: 'south', south: 'north' }
const OUTWARD: Record<Side, number> = { west: -1, east: 1, north: -1, south: 1 }

const vertical = (side: Side) => side === 'west' || side === 'east'

const lineOf = ({ x, y, width, height }: Rect, side: Side) => ({ west: x, east: x + width, north: y, south: y + height })[side]

const spanOf = ({ x, y, width, height }: Rect, side: Side): [number, number] => (vertical(side) ? [y, y + height] : [x, x + width])

const within = ([from, to]: [number, number], [start, end]: [number, number]) => from >= start && to <= end

const overlapping = ([from, to]: [number, number], [start, end]: [number, number]) => from < end && to > start

// The shape a side ends on, whose wall it follows: the longer of the two sides, or the room when they are alike.
const hostOf = (shape: Turned, side: Side, all: Turned[]) =>
  all.find((other) => {
    if (other === shape || lineOf(other.rect, OPPOSITE[side]) !== lineOf(shape.rect, side)) return false
    const [mine, theirs] = [spanOf(shape.rect, side), spanOf(other.rect, OPPOSITE[side])]
    if (!within(mine, theirs)) return false
    return !within(theirs, mine) || (other.room && !shape.room)
  })

const touches = (shape: Turned, side: Side, all: Turned[], gap: number) =>
  all.filter(
    (other) =>
      other !== shape &&
      (lineOf(other.rect, OPPOSITE[side]) - lineOf(shape.rect, side)) * OUTWARD[side] === gap &&
      overlapping(spanOf(shape.rect, side), spanOf(other.rect, OPPOSITE[side])),
  )

// How far a side moves outwards for the floor to stay the same once its wall lies half over it.
const growthOf = (shape: Turned, side: Side, all: Turned[]): number => {
  const host = hostOf(shape, side, all)
  if (host) return -growthOf(host, OPPOSITE[side], all)
  if (touches(shape, side, all, 0).some((other) => !hostOf(other, OPPOSITE[side], all))) return 0
  // Across a one cell wall the two areas would share cells, so both sides stay.
  if (touches(shape, side, all, 2 * THICK_HALF).length) return 0
  return THICK_HALF
}

const grown = ({ x, y, width, height }: Rect, growth: Growth): Point[] => {
  const [left, right] = [x - growth.west, x + width + growth.east]
  const [top, bottom] = [y - growth.north, y + height + growth.south]
  return [
    [left, top],
    [right, top],
    [right, bottom],
    [left, bottom],
  ]
}

const shapesOf = (b: BuildingJson): [string, ShapeJson][] => [
  ...Object.entries(b.rooms),
  ...b.corridors.map((shape, index): [string, ShapeJson] => [`#${index}`, shape]),
]

const samePoints = (a: Point[], b: Point[]) => a.length === b.length && a.every(([x, y], i) => x === b[i]![0] && y === b[i]![1])

// The walls of a polygon lie half over its floor, those of a rectangle outside it: rectangles turned into polygons grow by that half.
export const keptFloor = (before: BuildingJson, after: BuildingJson): BuildingJson => {
  const next = new Map(shapesOf(after))
  const turned = shapesOf(before).flatMap(([key, shape]): Turned[] => {
    const now = next.get(key)
    if (isPolygonJson(shape) || !now || !isPolygonJson(now) || !samePoints(now.points, pointsOfShape(shape))) return []
    return [{ key, room: !key.startsWith('#'), rect: shape }]
  })
  if (turned.length === 0) return after
  const growths = new Map(
    turned.map((shape) => {
      const growth = Object.fromEntries(SIDES.map((side) => [side, growthOf(shape, side, turned)])) as Growth
      return [shape.key, { ...shape, growth }]
    }),
  )
  const polygon = (key: string, shape: ShapeJson): ShapeJson => {
    const found = growths.get(key)
    return found ? withSkins({ points: grown(found.rect, found.growth) }, shape) : shape
  }
  // What lies on a side of a turned room moves with that side.
  const follow = (room: string, points: Point[]): Point[] => {
    const found = growths.get(room)
    if (!found) return points
    const side = SIDES.find((candidate) => {
      const [from, to] = spanOf(found.rect, candidate)
      const line = lineOf(found.rect, candidate)
      const [a, b] = vertical(candidate)
        ? [
            { x: line, y: from },
            { x: line, y: to },
          ]
        : [
            { x: from, y: line },
            { x: to, y: line },
          ]
      return points.every(([x, y]) => distanceToSegment({ a, b }, { x, y }) <= 0.01)
    })
    if (!side) return points
    const shift = found.growth[side] * OUTWARD[side]
    return points.map(([x, y]) => (vertical(side) ? [x + shift, y] : [x, y + shift]))
  }
  return {
    ...after,
    rooms: Object.fromEntries(Object.entries(after.rooms).map(([name, shape]) => [name, polygon(name, shape)])),
    corridors: after.corridors.map((shape, index) => polygon(`#${index}`, shape)),
    doors: after.doors.map((door) => {
      const [from, to] = follow(door.room, [door.from, door.to])
      return { ...door, from: from!, to: to! }
    }),
    furnishings: after.furnishings.map((item) => (item.kind === 'hanging' ? { ...item, at: follow(item.room, [item.at])[0]! } : item)),
    ...(after.cameras && { cameras: after.cameras.map((camera) => ({ ...camera, at: follow(camera.room, [camera.at])[0]! })) }),
  }
}
