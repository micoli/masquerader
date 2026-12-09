import { building, propCell } from './building'
import type { Place, Prop } from './furnish'
import { isWall } from './map'
import type { Point } from '../core/types'

export type { Prop }

export const props = (): Prop[] => building().props

// Centre of the prop that stands at a station.
export const propOf = (station: Place): Point => {
  const { x, y } = propCell(building().rooms, station)
  return { x: x + 0.5, y: y + 0.5 }
}

// Furniture stops the living but, unlike a wall, can be seen over.
export const isBlocked = (x: number, y: number): boolean => {
  if (isWall(x, y)) return true
  const { solid, width } = building()
  return solid.has(Math.floor(y) * width + Math.floor(x))
}
