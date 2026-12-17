import type { Point } from '../core/types'
import type { HangingJson, ShapeJson } from './buildingSchema'
import { type Area, type Prop, TURN_STEPS } from './furnish'
import { areaOf, contains } from './geometry'
import { closestOnSegment, edgesOf, THICK_HALF } from './walls'

export type Side = HangingJson['side']

// What hangs on a wall instead of standing on a cell.
export const isHangable = (model: string) => model.startsWith('painting-')

export const HANGING_LIFT = 0.25
const SURFACE = 0.04
const PROBE = 0.1

export interface Hung extends Point {
  // The unit vector the hanging looks along, away from the wall.
  facing: Point
  // The point of the wall line it hangs on.
  at: Point
}

const nearestEdge = (area: Area, p: Point) =>
  edgesOf(area)
    .map((edge) => ({ edge, on: closestOnSegment(edge, p) }))
    .reduce((best, candidate) => {
      const gap = (c: typeof candidate) => Math.hypot(c.on.x - p.x, c.on.y - p.y)
      return gap(candidate) < gap(best) ? candidate : best
    })

// Where a hanging stands: on the wall line nearest to `at`, pushed off it by the thickness of the wall, on the chosen side.
export const hungOn = (shape: ShapeJson, at: Point, side: Side): Hung => {
  const area = areaOf(shape)
  const { edge, on } = nearestEdge(area, at)
  const length = Math.hypot(edge.b.x - edge.a.x, edge.b.y - edge.a.y) || 1
  const normal = { x: -(edge.b.y - edge.a.y) / length, y: (edge.b.x - edge.a.x) / length }
  const inward = contains(area, on.x + normal.x * PROBE, on.y + normal.y * PROBE) ? normal : { x: -normal.x, y: -normal.y }
  const facing = side === 'in' ? inward : { x: -inward.x, y: -inward.y }
  const offset = ('points' in shape ? THICK_HALF : 0) + SURFACE
  return { x: on.x + facing.x * offset, y: on.y + facing.y * offset, facing, at: on }
}

// A wall at any angle needs a fraction of a turn step.
export const turnOf = ({ x, y }: Point): number => (Math.atan2(x, y) * TURN_STEPS) / (2 * Math.PI)

export const hangingProp = ({ model, at, side, lift }: HangingJson, shape: ShapeJson): Prop => {
  const hung = hungOn(shape, { x: at[0], y: at[1] }, side)
  return { model, x: hung.x, y: hung.y, turn: turnOf(hung.facing), lift: lift ?? HANGING_LIFT, cells: [] }
}

// The point of the outline of a shape nearest to `p`, to a hundredth of a cell.
export const onWall = (shape: ShapeJson, p: Point): [number, number] => {
  const { on } = nearestEdge(areaOf(shape), p)
  return [Math.round(on.x * 100) / 100, Math.round(on.y * 100) / 100]
}

// The wall nearest to a point, among the rooms: which room, where on its outline and which side of the wall the point is on.
export const wallNear = (rooms: Record<string, ShapeJson>, p: Point, reach: number): Pick<HangingJson, 'room' | 'at' | 'side'> | null => {
  const found = Object.entries(rooms)
    .map(([room, shape]) => ({ room, shape, ...nearestEdge(areaOf(shape), p) }))
    .map((candidate) => ({ ...candidate, gap: Math.hypot(candidate.on.x - p.x, candidate.on.y - p.y) }))
    .filter(({ gap }) => gap <= reach)
    .sort((first, second) => first.gap - second.gap)[0]
  if (!found) return null
  const inside = contains(areaOf(found.shape), p.x, p.y)
  const round = (n: number) => Math.round(n * 100) / 100
  return { room: found.room, at: [round(found.on.x), round(found.on.y)], side: inside ? 'in' : 'out' }
}
