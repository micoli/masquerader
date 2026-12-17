import type { BuildingJson, DoorJson, FurnishingJson, PlaceJson, ShapeJson } from '../../../src/shared/building/buildingSchema'
import type { Rect } from '../../../src/shared/building/furnish'
import { areaOf, cellIn, contains, isPolygonJson } from '../../../src/shared/building/geometry'
import { distanceToSegment } from '../../../src/shared/building/walls'
import {
  mapPlaces,
  pointsOfShape,
  type Selection,
  type Spot,
  samePlace,
  sameSelection,
  settled,
  shapeAt,
  standingOf,
  withShape,
} from './edits'

export type Change = { kind: 'moved' } | { kind: 'inserted'; edge: number } | { kind: 'removed'; index: number }

type Point = [number, number]

const hundredth = (n: number) => Math.round(n * 100) / 100

const lengthOf = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1])

const sameEdge = (a: Point, b: Point, c: Point, d: Point) => a[0] === c[0] && a[1] === c[1] && b[0] === d[0] && b[1] === d[1]

export const edgeCarrying = (points: Point[], door: DoorJson): number =>
  points.findIndex((a, i) => {
    const edge = { a: { x: a[0], y: a[1] }, b: { x: points[(i + 1) % points.length]![0], y: points[(i + 1) % points.length]![1] } }
    return [door.from, door.to].every(([x, y]) => distanceToSegment(edge, { x: x!, y: y! }) <= 0.01)
  })

const fractionOn = (a: Point, b: Point, p: Point) => {
  const length = lengthOf(a, b)
  return length === 0 ? 0 : ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / (length * length)
}

interface Target {
  edge: number
  at: number
}

// Where the middle of a door, at `at` along edge `edge` of the old outline, lies on the new outline.
const retarget = (before: Point[], change: Change, edge: number, at: number, after: Point[]): Target => {
  if (change.kind === 'moved') return { edge, at }
  if (change.kind === 'inserted') {
    if (edge < change.edge) return { edge, at }
    if (edge > change.edge) return { edge: edge + 1, at }
    const split = fractionOn(before[edge]!, before[(edge + 1) % before.length]!, after[change.edge + 1]!)
    if (split <= 0) return { edge: edge + 1, at }
    if (split >= 1 || at < split) return { edge, at: split >= 1 ? at : at / split }
    return { edge: edge + 1, at: (at - split) / (1 - split) }
  }
  const { index } = change
  const count = before.length
  const previous = (index + count - 1) % count
  const merged = index === 0 ? count - 2 : index - 1
  const first = lengthOf(before[previous]!, before[index]!)
  const second = lengthOf(before[index]!, before[(index + 1) % count]!)
  const total = first + second
  if (edge === previous) return { edge: merged, at: (at * first) / total }
  if (edge === index) return { edge: merged, at: (first + at * second) / total }
  return { edge: edge > index ? edge - 1 : edge, at }
}

const sameSpot = (a: Point, b: Point) => a[0] === b[0] && a[1] === b[1]

// A side that grows or shrinks from one end keeps its door at the same distance from the end that stayed.
const anchored = (target: Target, a: Point, b: Point, newA: Point, newB: Point): Target => {
  const [oldLength, newLength] = [lengthOf(a, b), lengthOf(newA, newB)]
  if (newLength === 0) return target
  if (sameSpot(a, newA)) return { ...target, at: (target.at * oldLength) / newLength }
  if (sameSpot(b, newB)) return { ...target, at: 1 - ((1 - target.at) * oldLength) / newLength }
  return target
}

const placed = (door: DoorJson, target: Target, after: Point[]): DoorJson => {
  const a = after[target.edge]!
  const b = after[(target.edge + 1) % after.length]!
  const length = lengthOf(a, b)
  const wanted = lengthOf(door.from, door.to)
  if (length < 1) return door
  const straight = a[0] === b[0] || a[1] === b[1]
  const size = straight ? Math.min(Math.max(1, Math.round(wanted)), Math.floor(length)) : Math.min(wanted, length)
  const start = Math.min(Math.max(target.at * length - size / 2, 0), length - size)
  const origin = straight ? Math.round(start) : start
  const point = (distance: number): Point => [
    hundredth(a[0] + ((b[0] - a[0]) * distance) / length),
    hundredth(a[1] + ((b[1] - a[1]) * distance) / length),
  ]
  return { ...door, from: point(origin), to: point(origin + size) }
}

const followDoors = (b: BuildingJson, room: string, before: Point[], after: Point[], change: Change): BuildingJson => ({
  ...b,
  doors: b.doors.map((door) => {
    if (door.room !== room) return door
    const edge = edgeCarrying(before, door)
    if (edge < 0) return door
    const a = before[edge]!
    const c = before[(edge + 1) % before.length]!
    const middle: Point = [(door.from[0] + door.to[0]) / 2, (door.from[1] + door.to[1]) / 2]
    const target = retarget(before, change, edge, fractionOn(a, c, middle), after)
    const [newA, newB] = [after[target.edge]!, after[(target.edge + 1) % after.length]!]
    if (change.kind !== 'moved') return placed(door, target, after)
    if (sameEdge(a, c, newA, newB)) return door
    return placed(door, anchored(target, a, c, newA, newB), after)
  }),
})

// A place that stood in the reshaped area and now stands in no room moves to the nearest cell from which it works again.
const pullInside = (b: BuildingJson, old: ShapeJson, next: ShapeJson): BuildingJson => {
  const [was, is] = [areaOf(old), areaOf(next)]
  const rooms = Object.values(b.rooms).map(areaOf)
  const works = (place: PlaceJson, withDirection: boolean) => {
    const stand = standingOf(place, withDirection)
    return rooms.some((room) => cellIn(room, stand.x, stand.y))
  }
  const candidates: { x: number; y: number }[] = []
  for (let y = Math.floor(is.y); y < Math.ceil(is.y + is.height); y++) {
    for (let x = Math.floor(is.x); x < Math.ceil(is.x + is.width); x++) candidates.push({ x, y })
  }
  return mapPlaces(b, (place, withDirection) => {
    const stand = standingOf(place, withDirection)
    if (!contains(was, stand.x + 0.5, stand.y + 0.5) || works(place, withDirection)) return place
    const best = candidates
      .map((cell) => ({ ...place, x: cell.x, y: cell.y }))
      .filter((moved) => cellIn(is, moved.x, moved.y) && works(moved, withDirection))
      .sort((p, q) => Math.hypot(p.x - place.x, p.y - place.y) - Math.hypot(q.x - place.x, q.y - place.y))[0]
    return best ?? place
  })
}

const footprintOf = (item: FurnishingJson): { x: number; y: number }[] => {
  if (item.kind === 'hanging') return []
  const [width, height] = item.kind === 'furniture' ? [item.width ?? 1, item.height ?? 1] : [1, 1]
  return Array.from({ length: width * height }, (_, i) => ({ x: item.x + (i % width), y: item.y + Math.floor(i / width) }))
}

// Furniture that stood in the reshaped area and now sticks out of the floor moves to the nearest free cells it fits on.
const pullFurnishings = (b: BuildingJson, old: ShapeJson, next: ShapeJson): BuildingJson => {
  const [was, is] = [areaOf(old), areaOf(next)]
  const floor = [...Object.values(b.rooms), ...b.corridors].map(areaOf)
  const onFloor = ({ x, y }: { x: number; y: number }) => floor.some((area) => cellIn(area, x, y))
  const taken: { x: number; y: number }[] = []
  const take = (cells: { x: number; y: number }[]) => taken.push(...cells)
  const free = (cells: { x: number; y: number }[]) => cells.every((cell) => !taken.some((other) => samePlace(cell, other)))
  const places = [...b.templates.flatMap((template) => template.stations), ...b.passages.flat(), ...Object.values(b.sabotage).flat()]
  places.forEach((place) => take([place, standingOf(place, true)]))
  const stuck = (item: FurnishingJson) =>
    item.kind !== 'hanging' && contains(was, item.x + 0.5, item.y + 0.5) && !footprintOf(item).every(onFloor)
  b.furnishings.filter((item) => !stuck(item)).forEach((item) => take(footprintOf(item)))
  const furnishings = b.furnishings.map((item) => {
    if (item.kind === 'hanging' || !stuck(item)) return item
    const moved = { ...item }
    const best = Array.from({ length: Math.ceil(is.height) * Math.ceil(is.width) }, (_, i) => ({
      x: Math.floor(is.x) + (i % Math.ceil(is.width)),
      y: Math.floor(is.y) + Math.floor(i / Math.ceil(is.width)),
    }))
      .map((cell) => ({ ...moved, x: cell.x, y: cell.y }))
      .filter((candidate) => footprintOf(candidate).every(onFloor) && free(footprintOf(candidate)) && cellIn(is, candidate.x, candidate.y))
      .sort((p, q) => Math.hypot(p.x - item.x, p.y - item.y) - Math.hypot(q.x - item.x, q.y - item.y))[0]
    take(footprintOf(best ?? item))
    return best ?? item
  })
  return { ...b, furnishings }
}

// The building with the selected room or corridor reshaped; its doors stay on their side and the places that fell outside come back in.
export const reshaped = (b: BuildingJson, selection: Selection, next: ShapeJson, change: Change = { kind: 'moved' }): BuildingJson => {
  const old = shapeAt(b, selection)
  if (!old) return b
  const reshape = withShape(b, selection, next)
  const doors = selection.type === 'room' ? followDoors(reshape, selection.name, pointsOfShape(old), pointsOfShape(next), change) : reshape
  return pullFurnishings(pullInside(doors, old, next), old, next)
}

const near = (p: Point, q: Point) => Math.hypot(p[0] - q[0], p[1] - q[1]) <= 0.011

// The four corners of a polygon as a rectangle, when they are one.
const asRect = (points: Point[]): Rect | undefined => {
  if (points.length !== 4) return undefined
  const [xs, ys] = [[...new Set(points.map(([x]) => x))], [...new Set(points.map(([, y]) => y))]]
  if (xs.length !== 2 || ys.length !== 2) return undefined
  const corners = new Set(points.map(([x, y]) => `${x},${y}`))
  if (corners.size !== 4) return undefined
  const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  return { x: left, y: top, width: right - left, height: bottom - top }
}

// Every shape but the skipped one has its vertices moved by `shift`; a rectangle whose corners move together stays a rectangle.
const followed = (b: BuildingJson, skip: Selection | null, shift: (point: Point) => Point): BuildingJson => {
  const targets: Selection[] = [
    ...Object.keys(b.rooms).map((name) => ({ type: 'room' as const, name })),
    ...b.corridors.map((_, index) => ({ type: 'corridor' as const, index })),
  ]
  return targets.reduce((current, target) => {
    if (sameSelection(target, skip)) return current
    const shape = shapeAt(current, target)
    if (!shape) return current
    const points = pointsOfShape(shape)
    const moved = points.map(shift)
    if (moved.every(([x, y], i) => x === points[i]![0] && y === points[i]![1])) return current
    const rect = isPolygonJson(shape) ? undefined : asRect(moved)
    return reshaped(current, target, rect ?? { points: moved })
  }, b)
}

// Every other room and corridor with a vertex on `from` has it follow to `to`.
export const welded = (b: BuildingJson, skip: Selection | null, from: Point, to: Point): BuildingJson =>
  near(from, to) ? b : followed(b, skip, (point) => (near(point, from) ? to : point))

// A vertex of the selected polygon moved to a point; the vertices of the other shapes lying on it come along.
export const movedVertex = (b: BuildingJson, selection: Selection, index: number, to: Spot, weld = true): BuildingJson => {
  const old = shapeAt(b, selection)
  if (!old) return b
  const points = pointsOfShape(old)
  const target: Point = settled(to)
  const moved = reshaped(b, selection, { points: points.map((point, i) => (i === index ? target : point)) })
  return weld ? welded(moved, selection, points[index]!, target) : moved
}

const segment = (a: Point, b: Point) => ({ a: { x: a[0], y: a[1] }, b: { x: b[0], y: b[1] } })

const lies = (sides: { a: { x: number; y: number }; b: { x: number; y: number } }[], [x, y]: Point) =>
  sides.filter((side) => distanceToSegment(side, { x, y }) <= 0.011)

// A rectangle resized; the vertices of other shapes lying on a side that moves move with it.
export const resizedRect = (b: BuildingJson, selection: Selection, next: Rect, weld = true): BuildingJson => {
  const old = shapeAt(b, selection)
  const resized = reshaped(b, selection, next)
  if (!weld || !old || isPolygonJson(old)) return resized
  const [right, bottom, nextRight, nextBottom] = [old.x + old.width, old.y + old.height, next.x + next.width, next.y + next.height]
  const sides = [
    { side: segment([old.x, old.y], [old.x, bottom]), shift: [next.x - old.x, 0] },
    { side: segment([right, old.y], [right, bottom]), shift: [nextRight - right, 0] },
    { side: segment([old.x, old.y], [right, old.y]), shift: [0, next.y - old.y] },
    { side: segment([old.x, bottom], [right, bottom]), shift: [0, nextBottom - bottom] },
  ].filter(({ shift }) => shift[0] !== 0 || shift[1] !== 0)
  return followed(resized, selection, ([x, y]) => {
    const on = sides.filter(({ side }) => lies([side], [x, y]).length)
    return [x + on.reduce((sum, { shift }) => sum + shift[0]!, 0), y + on.reduce((sum, { shift }) => sum + shift[1]!, 0)]
  })
}
