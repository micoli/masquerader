import { type Building, isWall } from '../building/building'
import { isShut, NOTHING_SHUT } from '../building/doors'
import { SIGHT_RANGE } from '../core/config'
import type { Point } from '../core/types'

const SAMPLE_STEP = 0.1

// The target's own cell never blocks, so that walls and shut doors themselves can be seen.
export const canSee = (building: Building, from: Point, to: Point, range = SIGHT_RANGE, shut = NOTHING_SHUT): boolean => {
  const distance = Math.hypot(to.x - from.x, to.y - from.y)
  if (distance > range) return false
  const steps = Math.ceil(distance / SAMPLE_STEP)
  for (let i = 1; i < steps; i++) {
    const x = from.x + ((to.x - from.x) * i) / steps
    const y = from.y + ((to.y - from.y) * i) / steps
    if (!isWall(building, x, y) && !isShut(building, shut, x, y)) continue
    return Math.floor(x) === Math.floor(to.x) && Math.floor(y) === Math.floor(to.y)
  }
  return true
}
