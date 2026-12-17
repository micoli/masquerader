import { type Building, isWall } from '../building/building'
import { isShut, NOTHING_SHUT } from '../building/doors'
import { SIGHT_RANGE } from '../core/config'
import type { Point } from '../core/types'

const SAMPLE_STEP = 0.1
const EPSILON = 1e-6

// Whether the line of sight crosses a wall drawn on a line; ending on the wall itself does not count.
const crossesWall = (building: Building, from: Point, to: Point): boolean =>
  building.sightWalls.some(({ a, b }) => {
    if (Math.max(a.x, b.x) < Math.min(from.x, to.x) || Math.min(a.x, b.x) > Math.max(from.x, to.x)) return false
    if (Math.max(a.y, b.y) < Math.min(from.y, to.y) || Math.min(a.y, b.y) > Math.max(from.y, to.y)) return false
    const dx = to.x - from.x
    const dy = to.y - from.y
    const ex = b.x - a.x
    const ey = b.y - a.y
    const denominator = dx * ey - dy * ex
    if (Math.abs(denominator) < EPSILON) return false
    const t = ((a.x - from.x) * ey - (a.y - from.y) * ex) / denominator
    const u = ((a.x - from.x) * dy - (a.y - from.y) * dx) / denominator
    return t > EPSILON && t < 1 - EPSILON && u >= 0 && u <= 1
  })

// The target's own cell never blocks, so that walls and shut doors themselves can be seen.
export const canSee = (building: Building, from: Point, to: Point, range = SIGHT_RANGE, shut = NOTHING_SHUT): boolean => {
  const distance = Math.hypot(to.x - from.x, to.y - from.y)
  if (distance > range) return false
  if (crossesWall(building, from, to)) return false
  const steps = Math.ceil(distance / SAMPLE_STEP)
  for (let i = 1; i < steps; i++) {
    const x = from.x + ((to.x - from.x) * i) / steps
    const y = from.y + ((to.y - from.y) * i) / steps
    if (!isWall(building, x, y) && !isShut(building, shut, x, y)) continue
    return Math.floor(x) === Math.floor(to.x) && Math.floor(y) === Math.floor(to.y)
  }
  return true
}
