import type { Building } from '../shared/building/building'
import type { WallSkin } from '../shared/building/buildingSchema'
import { contains } from '../shared/building/geometry'
import { distanceToSegment, edgesOf } from '../shared/building/walls'
import type { Point } from '../shared/core/types'

// Walls are rounded to a hundredth of a cell.
const ON_OUTLINE = 0.02

// The skin of the room or corridor a point belongs to, its outline included.
export const wallSkinAt = ({ areas, wallSkin }: Pick<Building, 'areas' | 'wallSkin'>, point: Point): WallSkin => {
  const area =
    areas.find((candidate) => contains(candidate, point.x, point.y)) ??
    areas.find((candidate) => edgesOf(candidate).some((edge) => distanceToSegment(edge, point) <= ON_OUTLINE))
  return area?.walls ?? wallSkin
}
