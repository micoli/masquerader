import type { BuildingJson, DoorJson, HangingJson } from '../../../src/shared/building/buildingSchema'
import { hungOn, onWall, wallNear } from '../../../src/shared/building/hangings'
import { collides } from '../../../src/shared/space/movement'
import { move, overlaps, placeAtSelection, pointsOfShape, type Selection, type Spot, snapHalf } from './edits'
import { edgeCarrying, welded } from './follow'
import { compiled, onFloor } from './geometry'
import { existingPoints, stopAhead } from './magnet'

type Point = [number, number]

export type DoorEnd = 'low' | 'high'

interface Span {
  origin: Point
  direction: Point
  length: number
  start: number
  width: number
  reversed: boolean
}

const hundredth = (n: number) => Math.round(n * 100) / 100

const alongOf = (span: Pick<Span, 'origin' | 'direction'>, [x, y]: Point) =>
  (x - span.origin[0]) * span.direction[0] + (y - span.origin[1]) * span.direction[1]

// Where a door lies on the side of its room: the distance from the start of the side and its width.
export const spanOf = (b: BuildingJson, index: number): Span | undefined => {
  const door = b.doors[index]
  const shape = door && b.rooms[door.room]
  if (!door || !shape) return undefined
  const points = pointsOfShape(shape)
  const edge = edgeCarrying(points, door)
  if (edge < 0) return undefined
  const origin = points[edge]!
  const end = points[(edge + 1) % points.length]!
  const length = Math.hypot(end[0] - origin[0], end[1] - origin[1])
  const direction: Point = [(end[0] - origin[0]) / length, (end[1] - origin[1]) / length]
  const [first, second] = [alongOf({ origin, direction }, door.from), alongOf({ origin, direction }, door.to)]
  return { origin, direction, length, start: Math.min(first, second), width: Math.abs(second - first), reversed: first > second }
}

const edited = (b: BuildingJson, index: number, next: DoorJson, weld: boolean): BuildingJson => {
  const old = b.doors[index]!
  const doors = b.doors.map((door, i) => (i === index ? next : door))
  if (!weld) return { ...b, doors }
  const skip: Selection = { type: 'room', name: old.room }
  return welded(welded({ ...b, doors }, skip, old.from, next.from), skip, old.to, next.to)
}

const placed = (b: BuildingJson, index: number, span: Span, start: number, width: number, weld: boolean, free = false): BuildingJson => {
  const door = b.doors[index]!
  if (span.length < 1) return b
  const size = Math.min(Math.max(1, free ? width : snapHalf(width)), span.length)
  const from = Math.min(Math.max(0, free ? start : snapHalf(start)), span.length - size)
  const point = (distance: number): Point => [
    hundredth(span.origin[0] + span.direction[0] * distance),
    hundredth(span.origin[1] + span.direction[1] * distance),
  ]
  const [low, high] = [point(from), point(from + size)]
  return edited(b, index, { ...door, from: span.reversed ? high : low, to: span.reversed ? low : high }, weld)
}

export const withDoorSpan = (b: BuildingJson, index: number, change: { start?: number; width?: number }, weld = true): BuildingJson => {
  const span = spanOf(b, index)
  if (!span) return b
  return placed(b, index, span, change.start ?? span.start, change.width ?? span.width, weld)
}

// The door slid along its side by a number of cells.
const slid = (b: BuildingJson, index: number, delta: number, weld: boolean): BuildingJson => {
  const span = spanOf(b, index)
  return span ? placed(b, index, span, span.start + delta, span.width, weld) : b
}

// One end of the door dragged along its side to a point of the map.
export const draggedDoorEnd = (b: BuildingJson, index: number, end: DoorEnd, point: Spot, weld = true): BuildingJson => {
  const span = spanOf(b, index)
  if (!span) return b
  const along = alongOf(span, [point.x, point.y])
  const at = point.exact ? along : snapHalf(along)
  const free = !!point.exact
  if (end === 'low') {
    const start = Math.min(at, span.start + span.width - 1)
    return placed(b, index, span, start, span.start + span.width - start, weld, free)
  }
  return placed(b, index, span, span.start, at - span.start, weld, free)
}

export const endsOf = (b: BuildingJson, index: number): { low: Point; high: Point } | undefined => {
  const door = b.doors[index]
  const span = spanOf(b, index)
  if (!door || !span) return undefined
  return span.reversed ? { low: door.to, high: door.from } : { low: door.from, high: door.to }
}

export const endNear = (b: BuildingJson, index: number, point: Spot, reach = 0.4): DoorEnd | null => {
  const ends = endsOf(b, index)
  if (!ends) return null
  const [low, high] = [ends.low, ends.high].map(([x, y]) => Math.hypot(x - point.x, y - point.y))
  if (Math.min(low!, high!) > reach) return null
  return low! <= high! ? 'low' : 'high'
}

// Where, along its side, the existing points lying on that side are.
const stopsOnSide = (b: BuildingJson, span: Span): number[] =>
  existingPoints(b)
    .filter(([x, y]) => {
      const [dx, dy] = [x - span.origin[0], y - span.origin[1]]
      const across = Math.abs(dx * span.direction[1] - dy * span.direction[0])
      return across <= 0.011 && alongOf(span, [x, y]) >= -0.011 && alongOf(span, [x, y]) <= span.length + 0.011
    })
    .map((point) => alongOf(span, point))

// An arrow key on a selected end of a door: the end goes to the next line of the grid or to a point of the side, and the
// door gets narrower or wider.
export const nudgedDoorEnd = (
  b: BuildingJson,
  index: number,
  end: DoorEnd,
  arrow: { x: number; y: number },
  half: boolean,
  weld = true,
): BuildingJson => {
  const span = spanOf(b, index)
  if (!span) return b
  const push = arrow.x * span.direction[0] + arrow.y * span.direction[1]
  if (Math.abs(push) < 1e-9) return b
  const current = end === 'low' ? span.start : span.start + span.width
  const others = stopsOnSide(b, span).filter((along) => Math.abs(along - current) > 0.011)
  const target = hundredth(current + stopAhead(current, others, push > 0 ? 1 : -1, half ? 0.5 : 1))
  const point = { x: span.origin[0] + span.direction[0] * target, y: span.origin[1] + span.direction[1] * target, exact: true }
  return draggedDoorEnd(b, index, end, point, weld)
}

// How far an arrow key slides a door along its side: to the nearest of the next line of the grid of `step` and the position
// where one of its ends would meet a point lying on that side (another door, a neighbouring corner).
const doorStep = (b: BuildingJson, index: number, arrow: { x: number; y: number }, step: number): number => {
  const span = spanOf(b, index)
  if (!span) return 0
  const push = arrow.x * span.direction[0] + arrow.y * span.direction[1]
  if (Math.abs(push) < 1e-9) return 0
  const direction = push > 0 ? 1 : -1
  const ratio = span.start / step
  const gridLine = direction > 0 ? Math.floor(ratio + 1e-9) + 1 : Math.ceil(ratio - 1e-9) - 1
  const stops = stopsOnSide(b, span).flatMap((along) => [along - span.start, along - span.start - span.width])
  const ahead = [gridLine * step - span.start, ...stops].filter((delta) => delta * direction > 1e-9 && Math.abs(delta) <= step + 1e-9)
  return ahead.reduce((best, delta) => (Math.abs(delta) < Math.abs(best) ? delta : best), gridLine * step - span.start)
}

// A station, vent or sabotage point goes to the next cell where it can stand, jumping over cells that are blocked or off the floor.
const FREE_CELL_SEARCH = 12

const distances = (step: number) => Array.from({ length: FREE_CELL_SEARCH / step }, (_, i) => (i + 1) * step)

const placeFitter = (b: BuildingJson, place: { x: number; y: number }) => {
  const built = compiled(b)
  return (dx: number, dy: number) => !built || !collides(built, place.x + 0.5 + dx, place.y + 0.5 + dy)
}

const movedPlace = (
  b: BuildingJson,
  selection: Selection,
  place: { x: number; y: number },
  arrow: { x: number; y: number },
  step: number,
) => {
  const fits = placeFitter(b, place)
  const free = (distance: number) => fits(arrow.x * distance, arrow.y * distance)
  const distance = distances(step).find(free) ?? step
  return move(b, selection, arrow.x * distance, arrow.y * distance)
}

const footprint = (item: { x: number; y: number; width?: number; height?: number }) =>
  Array.from({ length: item.width ?? 1 }, (_, i) =>
    Array.from({ length: item.height ?? 1 }, (_, j) => ({ x: item.x + i, y: item.y + j })),
  ).flat()

const rectOf = ({ x, y, width = 1, height = 1 }: { x: number; y: number; width?: number; height?: number }) => ({ x, y, width, height })

const furnitureFitter = (b: BuildingJson, index: number) => {
  const item = b.furnishings[index]
  if (item?.kind !== 'furniture') return undefined
  const built = compiled(b)
  const taken = b.furnishings.flatMap((other, i) => (i !== index && other.kind === 'furniture' ? [rectOf(other)] : []))
  return (dx: number, dy: number) => {
    const moved = { ...item, x: item.x + dx, y: item.y + dy }
    if (taken.some((other) => overlaps(other, rectOf(moved)))) return false
    return !built || footprint(moved).every((square) => onFloor(built, square))
  }
}

// A piece of furniture goes to the next cell where it stands on the floor and overlaps no other furniture.
const movedFurniture = (b: BuildingJson, selection: Selection, index: number, arrow: { x: number; y: number }, step: number) => {
  const stands = furnitureFitter(b, index)
  if (!stands) return b
  const fits = (distance: number) => stands(arrow.x * distance, arrow.y * distance)
  const distance = distances(step).find(fits) ?? step
  return move(b, selection, arrow.x * distance, arrow.y * distance)
}

// The middles of the furnishings along one axis, but for the one at `skip`: what a rug or a painting lines up with.
const centres = (b: BuildingJson, axis: 'x' | 'y', skip = -1): number[] =>
  b.furnishings.flatMap((other, i) => {
    if (i === skip || other.kind === 'hanging') return []
    return [other.kind === 'furniture' ? other[axis] + (other[axis === 'x' ? 'width' : 'height'] ?? 1) / 2 : other[axis]]
  })

const nearestStop = (value: number, stops: number[], reach: number): number =>
  stops.filter((stop) => Math.abs(stop - value) <= reach).sort((p, q) => Math.abs(p - value) - Math.abs(q - value))[0] ?? snapHalf(value)

// Where a rug or a painting rests for a pointer at a point: on the middle of a furnishing within reach, else on the nearest half cell.
export const ornamentSpot = (b: BuildingJson, point: { x: number; y: number }, reach: number, skip = -1) => ({
  x: hundredth(nearestStop(point.x, centres(b, 'x', skip), reach)),
  y: hundredth(nearestStop(point.y, centres(b, 'y', skip), reach)),
})

const HANG_REACH = 1.5

// A dragged hanging goes to the wall nearest to where it was dropped, on the side it was dropped on.
const hungByPointer = (b: BuildingJson, index: number, item: HangingJson, delta: { x: number; y: number }): BuildingJson => {
  const shape = b.rooms[item.room]
  if (!shape) return b
  const here = hungOn(shape, { x: item.at[0], y: item.at[1] }, item.side)
  const wall = wallNear(b.rooms, { x: here.x + delta.x, y: here.y + delta.y }, HANG_REACH)
  if (!wall) return b
  return { ...b, furnishings: b.furnishings.map((other, i) => (i === index ? { ...item, ...wall } : other)) }
}

// An arrow key slides a hanging along its wall.
const slidHanging = (b: BuildingJson, index: number, item: HangingJson, arrow: { x: number; y: number }, step: number): BuildingJson => {
  const shape = b.rooms[item.room]
  if (!shape) return b
  const { facing } = hungOn(shape, { x: item.at[0], y: item.at[1] }, item.side)
  const push = arrow.x * -facing.y + arrow.y * facing.x
  if (Math.abs(push) < 1e-9) return b
  const along = { x: item.at[0] - facing.y * Math.sign(push) * step, y: item.at[1] + facing.x * Math.sign(push) * step }
  return { ...b, furnishings: b.furnishings.map((other, i) => (i === index ? { ...item, at: onWall(shape, along) } : other)) }
}

// A dragged item dropped: a rug or a painting goes to ornamentSpot, a piece of furniture, a station, a vent or a sabotage point to the
// first of the cells the pointer may mean (given as offsets) where it fits, else to the first of them.
export const dropped = (
  b: BuildingJson,
  selection: Selection,
  delta: { x: number; y: number },
  offsets: { x: number; y: number }[],
  reach: number,
  weld = true,
): BuildingJson => {
  const index = selection.type === 'furnishing' ? selection.index : -1
  const item = b.furnishings[index]
  if (item?.kind === 'hanging') return hungByPointer(b, index, item, delta)
  if (item?.kind === 'ornament') {
    const spot = ornamentSpot(b, { x: item.x + delta.x, y: item.y + delta.y }, reach, index)
    return move(b, selection, spot.x - item.x, spot.y - item.y)
  }
  const place = placeAtSelection(b, selection)
  const fits = place ? placeFitter(b, place) : furnitureFitter(b, index)
  const target = (fits && offsets.find(({ x, y }) => fits(x, y))) ?? offsets[0]
  if (!target || (!target.x && !target.y)) return b
  return shifted(b, selection, target.x, target.y, weld)
}

// An arrow key: one cell, or half a cell with shift. A door goes to the next line of that grid or to an existing point of its
// side, whichever comes first; a room or corridor never moves as a whole.
export const nudged = (
  b: BuildingJson,
  selection: Selection,
  arrow: { x: number; y: number },
  half: boolean,
  weld = true,
): BuildingJson => {
  if (selection.type === 'room' || selection.type === 'corridor') return b
  const step = half ? 0.5 : 1
  const index = selection.type === 'furnishing' ? selection.index : -1
  const item = b.furnishings[index]
  if (item?.kind === 'hanging') return slidHanging(b, index, item, arrow, step)
  if (item?.kind === 'ornament') {
    const dx = arrow.x ? stopAhead(item.x, centres(b, 'x', index), arrow.x > 0 ? 1 : -1, step) : 0
    const dy = arrow.y ? stopAhead(item.y, centres(b, 'y', index), arrow.y > 0 ? 1 : -1, step) : 0
    const moved = move(b, selection, dx, dy)
    return {
      ...moved,
      furnishings: moved.furnishings.map((other, i) =>
        i === index && other.kind !== 'hanging' ? { ...other, x: hundredth(other.x), y: hundredth(other.y) } : other,
      ),
    }
  }
  if (item?.kind === 'furniture') return movedFurniture(b, selection, index, arrow, step)
  const place = placeAtSelection(b, selection)
  if (place) return movedPlace(b, selection, place, arrow, step)
  if (selection.type === 'door') {
    const span = spanOf(b, selection.index)
    return span ? placed(b, selection.index, span, span.start + doorStep(b, selection.index, arrow, step), span.width, weld, true) : b
  }
  return shifted(b, selection, arrow.x, arrow.y, weld)
}

// Like `move`, but a door only slides along its own side.
export const shifted = (b: BuildingJson, selection: Selection, dx: number, dy: number, weld = true): BuildingJson => {
  if (selection.type !== 'door') return move(b, selection, dx, dy)
  const span = spanOf(b, selection.index)
  return span ? slid(b, selection.index, dx * span.direction[0] + dy * span.direction[1], weld) : b
}
