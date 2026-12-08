import { PLAYER_RADIUS } from './config'
import { isBlocked } from './decor'
import { MAP_HEIGHT, MAP_WIDTH } from './map'
import type { Point } from './types'

const OFFSETS = [-PLAYER_RADIUS, PLAYER_RADIUS]

export const collides = (x: number, y: number): boolean =>
  OFFSETS.some((ox) => OFFSETS.some((oy) => isBlocked(x + ox, y + oy)))

export const move = ({ x, y }: Point, dx: number, dy: number): Point => {
  const nextX = collides(x + dx, y) ? x : x + dx
  const nextY = collides(nextX, y + dy) ? y : y + dy
  return { x: nextX, y: nextY }
}

export const float = ({ x, y }: Point, dx: number, dy: number): Point => ({
  x: Math.min(MAP_WIDTH, Math.max(0, x + dx)),
  y: Math.min(MAP_HEIGHT, Math.max(0, y + dy)),
})
