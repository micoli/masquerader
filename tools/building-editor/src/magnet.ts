import type { BuildingJson } from '../../../src/shared/building/buildingSchema'
import { distanceToSegment } from '../../../src/shared/building/walls'
import { pointsOfShape, type Spot, snapHalf } from './edits'

const isHalf = (n: number) => snapHalf(n) === n

// Where shapes and doors have points.
export const existingPoints = (b: BuildingJson): [number, number][] => [
  ...Object.values(b.rooms).flatMap(pointsOfShape),
  ...b.corridors.flatMap(pointsOfShape),
  ...b.doors.flatMap(({ from, to }) => [from, to]),
]

const alignment = (
  b: BuildingJson,
  value: number,
  axis: 'x' | 'y',
  reach: number,
  skip: number[],
  halfOnly: boolean,
): number | undefined => {
  const index = axis === 'x' ? 0 : 1
  return existingPoints(b)
    .map((point) => point[index]!)
    .filter((coordinate) => !halfOnly || isHalf(coordinate))
    .filter((coordinate) => !skip.some((own) => Math.abs(own - coordinate) < 0.011) && Math.abs(coordinate - value) <= reach)
    .sort((p, q) => Math.abs(p - value) - Math.abs(q - value))[0]
}

const obliqueSides = (b: BuildingJson): { a: { x: number; y: number }; b: { x: number; y: number } }[] =>
  [...Object.values(b.rooms), ...b.corridors].flatMap((shape) => {
    const points = pointsOfShape(shape)
    return points
      .map(([x, y], i) => {
        const [nx, ny] = points[(i + 1) % points.length]!
        return { a: { x, y }, b: { x: nx, y: ny } }
      })
      .filter((side) => Math.abs(side.a.x - side.b.x) > 1e-6 && Math.abs(side.a.y - side.b.y) > 1e-6)
  })

type Side = ReturnType<typeof obliqueSides>[number]

const round2 = (n: number) => Math.round(n * 100) / 100

const projectOn = (side: Side, point: { x: number; y: number }) => {
  const [dx, dy] = [side.b.x - side.a.x, side.b.y - side.a.y]
  const along = Math.max(0, Math.min(1, ((point.x - side.a.x) * dx + (point.y - side.a.y) * dy) / (dx * dx + dy * dy)))
  return { x: round2(side.a.x + along * dx), y: round2(side.a.y + along * dy) }
}

// The point of an oblique side nearest to the pointer within reach: a half cell node of it when one is within reach, else the
// projection of the pointer onto it, which leaves the grid.
const nodeOnSides = (all: Side[], point: Spot, reach: number, halfOnly: boolean, ignore?: Spot): (Spot & { gap: number }) | undefined => {
  const sides = all.filter((side) => distanceToSegment(side, point) <= reach)
  if (!sides.length) return undefined
  const span = Math.ceil(reach * 2) + 1
  const [cx, cy] = [Math.round(point.x * 2), Math.round(point.y * 2)]
  const candidates: { x: number; y: number; gap: number }[] = []
  for (let i = -span; i <= span; i++) {
    for (let j = -span; j <= span; j++) {
      const [x, y] = [(cx + i) / 2, (cy + j) / 2]
      const gap = Math.hypot(x - point.x, y - point.y)
      if (gap > reach || (ignore && Math.hypot(x - ignore.x, y - ignore.y) <= 0.011)) continue
      if (sides.some((side) => distanceToSegment(side, { x, y }) <= 0.011)) candidates.push({ x, y, gap })
    }
  }
  const node = candidates.sort((p, q) => p.gap - q.gap)[0]
  if (node) return { ...node, exact: true }
  if (halfOnly) return undefined
  const nearest = sides.sort((p, q) => distanceToSegment(p, point) - distanceToSegment(q, point))[0]!
  const projected = projectOn(nearest, point)
  if (ignore && Math.hypot(projected.x - ignore.x, projected.y - ignore.y) <= 0.011) return undefined
  return { ...projected, exact: true, gap: Math.hypot(projected.x - point.x, projected.y - point.y) }
}

const onObliqueSide = (b: BuildingJson, point: Spot, reach: number, halfOnly: boolean, ignore?: Spot): Spot | undefined => {
  const node = nodeOnSides(obliqueSides(b), point, reach, halfOnly, ignore)
  return node && { x: node.x, y: node.y, exact: true }
}

// Where a corner of a rectangle dragged by the pointer lands when it is within reach of an oblique side.
export const magneticCorner = (b: BuildingJson, point: Spot, reach: number, halfOnly = false): Spot | undefined =>
  onObliqueSide(b, point, reach, halfOnly)

// The nearest point that already exists within reach; else the nearest half cell on an oblique side; else each axis on the coordinate of an existing point within reach, or on the
// nearest half cell. The point being dragged does not attract itself.
// With `halfOnly`, nothing off the half cell grid attracts and the result is always on it.
export const magnetic = (b: BuildingJson, point: Spot, reach: number, ignore?: Spot, halfOnly = false): Spot => {
  const nearest = existingPoints(b)
    .filter(([x, y]) => !halfOnly || (isHalf(x) && isHalf(y)))
    .filter(([x, y]) => !ignore || Math.hypot(x - ignore.x, y - ignore.y) > 0.011)
    .map(([x, y]) => ({ x, y, gap: Math.hypot(x - point.x, y - point.y) }))
    .filter(({ gap }) => gap <= reach)
    .sort((p, q) => p.gap - q.gap)[0]
  if (nearest) return { x: nearest.x, y: nearest.y, exact: true }
  const onSide = onObliqueSide(b, point, reach, halfOnly, ignore)
  if (onSide) return onSide
  const x = alignment(b, point.x, 'x', reach, ignore ? [ignore.x] : [], halfOnly)
  const y = alignment(b, point.y, 'y', reach, ignore ? [ignore.y] : [], halfOnly)
  return {
    x: x ?? snapHalf(point.x),
    y: y ?? snapHalf(point.y),
    ...((x !== undefined || y !== undefined) && { aligned: { ...(x !== undefined && { x: true }), ...(y !== undefined && { y: true }) } }),
  }
}

// The nearest coordinate of an existing point along one axis within reach, else the nearest half cell; `skip` lists coordinates that do not attract.
export const magneticLine = (
  b: BuildingJson,
  value: number,
  axis: 'x' | 'y',
  reach: number,
  skip: number[] = [],
  halfOnly = false,
): number => alignment(b, value, axis, reach, skip, halfOnly) ?? snapHalf(value)

// How far to go from `origin` in a direction: to the nearest of the next line of the grid of `step` and the given
// coordinates, none of them further than one step.
export const stopAhead = (origin: number, stops: number[], direction: 1 | -1, step: number): number => {
  const ratio = origin / step
  const gridLine = direction > 0 ? Math.floor(ratio + 1e-9) + 1 : Math.ceil(ratio - 1e-9) - 1
  const grid = gridLine * step - origin
  const ahead = stops.map((stop) => stop - origin).filter((delta) => delta * direction > 1e-9 && Math.abs(delta) <= step + 1e-9)
  return [grid, ...ahead].reduce((best, delta) => (Math.abs(delta) < Math.abs(best) ? delta : best))
}

// The cells a pointer may mean: the one under it first, then the neighbours whose area lies within reach of it, nearest first.
export const cellsNear = (cell: { x: number; y: number }, point: { x: number; y: number }, reach: number) =>
  [-1, 0, 1]
    .flatMap((i) => [-1, 0, 1].map((j) => ({ x: cell.x + i, y: cell.y + j })))
    .map((near) => ({
      near,
      gap: Math.hypot(Math.max(near.x - point.x, 0, point.x - near.x - 1), Math.max(near.y - point.y, 0, point.y - near.y - 1)),
    }))
    .filter(({ near, gap }) => (near.x === cell.x && near.y === cell.y) || gap <= reach)
    .sort((p, q) => (p.near.x === cell.x && p.near.y === cell.y ? -1 : q.near.x === cell.x && q.near.y === cell.y ? 1 : p.gap - q.gap))
    .map(({ near }) => near)
