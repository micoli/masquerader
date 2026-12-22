import { CAMERA_FOV, type Camera } from '../../../src/shared/building/cameras'
import { angleOf } from '../../../src/shared/building/furnish'
import { SIGHT_RANGE } from '../../../src/shared/core/config'
import type { Point } from '../../../src/shared/core/types'

const STEPS = 16

// The outline of all a camera can sweep, walls aside: the camera, then the arc at the end of its range.
export const coneOf = ({ x, y, turn, sweep }: Camera): Point[] => {
  const half = (sweep * Math.PI) / 180 + CAMERA_FOV / 2
  const arc = Array.from({ length: STEPS + 1 }, (_, i) => {
    const angle = angleOf(turn) - half + (2 * half * i) / STEPS
    return { x: x + Math.sin(angle) * SIGHT_RANGE, y: y + Math.cos(angle) * SIGHT_RANGE }
  })
  return [{ x, y }, ...arc]
}
