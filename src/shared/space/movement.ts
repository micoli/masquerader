import { PLAYER_RADIUS } from '../core/config'
import { isBlocked } from '../building/decor'
import { isShut, NOTHING_SHUT, type Shut } from '../building/doors'
import { mapHeight, mapWidth } from '../building/map'
import type { Point } from '../core/types'

const OFFSETS = [-PLAYER_RADIUS, PLAYER_RADIUS]

const touches = ({ x, y }: Point, blocks: (x: number, y: number) => boolean): boolean =>
  OFFSETS.some((ox) => OFFSETS.some((oy) => blocks(x + ox, y + oy)))

export const collides = (x: number, y: number, shut = NOTHING_SHUT): boolean =>
  touches({ x, y }, (cx, cy) => isBlocked(cx, cy) || isShut(shut, cx, cy))

export const caughtIn = (position: Point, shut: Shut): boolean => touches(position, (x, y) => isShut(shut, x, y))

export const move = ({ x, y }: Point, dx: number, dy: number, shut = NOTHING_SHUT): Point => {
  const nextX = collides(x + dx, y, shut) ? x : x + dx
  const nextY = collides(nextX, y + dy, shut) ? y : y + dy
  return { x: nextX, y: nextY }
}

export const float = ({ x, y }: Point, dx: number, dy: number): Point => ({
  x: Math.min(mapWidth(), Math.max(0, x + dx)),
  y: Math.min(mapHeight(), Math.max(0, y + dy)),
})
