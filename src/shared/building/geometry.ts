import type { Point } from '../core/types'
import type { PolygonJson, ShapeJson } from './buildingSchema'
import { type Area, centerOf, type Rect } from './furnish'

const EPSILON = 1e-9

export const isPolygonJson = (shape: ShapeJson): shape is PolygonJson => 'points' in shape

const hundredth = (n: number) => Math.round(n * 100) / 100

export const boundsOf = (points: Point[]): Rect => {
  const xs = points.map(({ x }) => x)
  const ys = points.map(({ y }) => y)
  const x = Math.min(...xs)
  const y = Math.min(...ys)
  return { x, y, width: hundredth(Math.max(...xs) - x), height: hundredth(Math.max(...ys) - y) }
}

export const areaOf = (shape: ShapeJson): Area => {
  if (!isPolygonJson(shape)) return shape
  const points = shape.points.map(([x, y]) => ({ x, y }))
  return { ...boundsOf(points), points, ...(shape.floor && { floor: shape.floor }), ...(shape.walls && { walls: shape.walls }) }
}

export const cross = (a: Point, b: Point, c: Point) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)

export const onSegment = (a: Point, b: Point, p: Point) =>
  Math.abs(cross(a, b, p)) < EPSILON &&
  p.x >= Math.min(a.x, b.x) - EPSILON &&
  p.x <= Math.max(a.x, b.x) + EPSILON &&
  p.y >= Math.min(a.y, b.y) - EPSILON &&
  p.y <= Math.max(a.y, b.y) + EPSILON

// The border counts as inside.
export const insidePolygon = (points: Point[], x: number, y: number): boolean => {
  let inside = false
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const a = points[i]!
    const b = points[j]!
    if (onSegment(a, b, { x, y })) return true
    if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) inside = !inside
  }
  return inside
}

// A rectangle owns its left and top sides, a polygon owns its whole border.
export const contains = (area: Area, x: number, y: number): boolean => {
  if (area.points) return insidePolygon(area.points, x, y)
  return x >= area.x && x < area.x + area.width && y >= area.y && y < area.y + area.height
}

// A cell belongs to an area when its centre does.
export const cellIn = (area: Area, cellX: number, cellY: number): boolean => contains(area, cellX + 0.5, cellY + 0.5)

export const cellsOf = (area: Area): Point[] => {
  const cells: Point[] = []
  for (let y = Math.floor(area.y); y < Math.ceil(area.y + area.height); y++) {
    for (let x = Math.floor(area.x); x < Math.ceil(area.x + area.width); x++) {
      if (cellIn(area, x, y)) cells.push({ x, y })
    }
  }
  return cells
}

// A point of the area to stand on: its centre when it is inside, else the centre of the closest cell inside.
export const middleOf = (area: Area): Point => {
  const middle = centerOf(area)
  if (!area.points || cellIn(area, Math.floor(middle.x), Math.floor(middle.y))) return middle
  const distance = (cell: Point) => Math.hypot(cell.x + 0.5 - middle.x, cell.y + 0.5 - middle.y)
  const [closest] = cellsOf(area).sort((a, b) => distance(a) - distance(b))
  return closest ? { x: closest.x + 0.5, y: closest.y + 0.5 } : middle
}

const crosses = (a: Point, b: Point, c: Point, d: Point): boolean => {
  const d1 = cross(a, b, c)
  const d2 = cross(a, b, d)
  const d3 = cross(c, d, a)
  const d4 = cross(c, d, b)
  if (
    ((d1 > EPSILON && d2 < -EPSILON) || (d1 < -EPSILON && d2 > EPSILON)) &&
    ((d3 > EPSILON && d4 < -EPSILON) || (d3 < -EPSILON && d4 > EPSILON))
  ) {
    return true
  }
  return onSegment(a, b, c) || onSegment(a, b, d) || onSegment(c, d, a) || onSegment(c, d, b)
}

export const selfIntersects = (points: Point[]): boolean =>
  points.some((a, i) =>
    points.some((c, k) => {
      if (k <= i + 1 || (i === 0 && k === points.length - 1)) return false
      return crosses(a, points[(i + 1) % points.length]!, c, points[(k + 1) % points.length]!)
    }),
  )

const areaTwice = (points: Point[]) =>
  points.reduce((sum, a, i) => {
    const b = points[(i + 1) % points.length]!
    return sum + a.x * b.y - b.x * a.y
  }, 0)

const HUNDREDTH = 100

const isHundredth = (n: number) => Math.abs(n * HUNDREDTH - Math.round(n * HUNDREDTH)) < 1e-6

// What is wrong with a polygon, empty when it can be a room or a corridor.
export const polygonProblems = (points: Point[]): string[] => {
  if (points.length < 3) return ['needs at least three vertices']
  if (points.some(({ x, y }) => !isHundredth(x) || !isHundredth(y))) return ['vertices must be rounded to a hundredth of a cell']
  if (selfIntersects(points)) return ['crosses itself']
  if (Math.abs(areaTwice(points)) < EPSILON) return ['has no area']
  return []
}
