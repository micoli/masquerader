import { PLAYER_RADIUS } from '../core/config'
import { isBlocked } from '../building/decor'
import { mapHeight, mapWidth } from '../building/map'
import type { Point } from '../core/types'

const OFFSETS = [-PLAYER_RADIUS, PLAYER_RADIUS]

export const collides = (x: number, y: number): boolean =>
  OFFSETS.some((ox) => OFFSETS.some((oy) => isBlocked(x + ox, y + oy)))

export const move = ({ x, y }: Point, dx: number, dy: number): Point => {
  const nextX = collides(x + dx, y) ? x : x + dx
  const nextY = collides(nextX, y + dy) ? y : y + dy
  return { x: nextX, y: nextY }
}

export const float = ({ x, y }: Point, dx: number, dy: number): Point => ({
  x: Math.min(mapWidth(), Math.max(0, x + dx)),
  y: Math.min(mapHeight(), Math.max(0, y + dy)),
})
