import type { Point } from '../core/types'
import { type Building, isWall, propCell } from './building'
import type { Place, Prop } from './furnish'

export type { Prop }

// Centre of the prop that stands at a station.
export const propOf = ({ rooms }: Building, station: Place): Point => {
  const { x, y } = propCell(rooms, station)
  return { x: x + 0.5, y: y + 0.5 }
}

// Furniture stops the living but, unlike a wall, can be seen over.
export const isBlocked = (building: Building, x: number, y: number): boolean => {
  if (isWall(building, x, y)) return true
  const { solid, width } = building
  return solid.has(Math.floor(y) * width + Math.floor(x))
}

const SEARCH_RADIUS = 6

// The point itself when it is free, otherwise the centre of the closest free cell.
export const freeNear = (building: Building, point: Point): Point => {
  if (!isBlocked(building, point.x, point.y)) return point
  let best = point
  let bestDistance = Infinity
  for (let dy = -SEARCH_RADIUS; dy <= SEARCH_RADIUS; dy++) {
    for (let dx = -SEARCH_RADIUS; dx <= SEARCH_RADIUS; dx++) {
      const spot = { x: Math.floor(point.x) + dx + 0.5, y: Math.floor(point.y) + dy + 0.5 }
      const distance = Math.hypot(spot.x - point.x, spot.y - point.y)
      if (distance >= bestDistance || isBlocked(building, spot.x, spot.y)) continue
      best = spot
      bestDistance = distance
    }
  }
  return best
}
