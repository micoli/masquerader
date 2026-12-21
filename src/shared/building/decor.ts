import type { Point } from '../core/types'
import { collides } from '../space/movement'
import { type Building, isWall } from './building'
import type { Place, Prop } from './furnish'

export type { Prop }

// Centre of the prop that stands at a station.
export const propOf = (station: Place): Point => station.prop ?? station

const squaresAt = ({ solidIndex, width }: Building, x: number, y: number): Point[] =>
  solidIndex.get(Math.floor(y) * width + Math.floor(x)) ?? []

// Furniture stops the living but, unlike a wall, can be seen over.
export const isBlocked = (building: Building, x: number, y: number): boolean =>
  isWall(building, x, y) ||
  squaresAt(building, x, y).some((square) => x >= square.x && x <= square.x + 1 && y >= square.y && y <= square.y + 1)

// Whether furniture covers the point, not merely touching it with an edge.
export const isCovered = (building: Building, x: number, y: number): boolean =>
  squaresAt(building, x, y).some((square) => x > square.x && x < square.x + 1 && y > square.y && y < square.y + 1)

// Whether anything stands on any part of the cell.
export const isCellBlocked = (building: Building, x: number, y: number): boolean =>
  isWall(building, x, y) || squaresAt(building, x, y).length > 0

const SEARCH_RADIUS = 6

// The point itself when a player fits there, otherwise the centre of the closest cell where one does.
export const freeNear = (building: Building, point: Point): Point => {
  if (!collides(building, point.x, point.y)) return point
  let best: Point | null = null
  let bestDistance = Infinity
  for (let dy = -SEARCH_RADIUS; dy <= SEARCH_RADIUS; dy++) {
    for (let dx = -SEARCH_RADIUS; dx <= SEARCH_RADIUS; dx++) {
      const spot = { x: Math.floor(point.x) + dx + 0.5, y: Math.floor(point.y) + dy + 0.5 }
      const distance = Math.hypot(spot.x - point.x, spot.y - point.y)
      if (distance >= bestDistance || collides(building, spot.x, spot.y)) continue
      best = spot
      bestDistance = distance
    }
  }
  return best ?? building.spawn
}
