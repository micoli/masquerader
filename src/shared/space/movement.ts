import type { Building } from '../building/building'
import { isBlocked } from '../building/decor'
import { isShut, NOTHING_SHUT, type Shut } from '../building/doors'
import { PLAYER_RADIUS } from '../core/config'
import type { Point } from '../core/types'

const OFFSETS = [-PLAYER_RADIUS, PLAYER_RADIUS]

const touches = ({ x, y }: Point, blocks: (x: number, y: number) => boolean): boolean =>
  OFFSETS.some((ox) => OFFSETS.some((oy) => blocks(x + ox, y + oy)))

export const collides = (building: Building, x: number, y: number, shut = NOTHING_SHUT): boolean =>
  touches({ x, y }, (cx, cy) => isBlocked(building, cx, cy) || isShut(building, shut, cx, cy))

export const caughtIn = (building: Building, position: Point, shut: Shut): boolean =>
  touches(position, (x, y) => isShut(building, shut, x, y))

export const move = (building: Building, { x, y }: Point, dx: number, dy: number, shut = NOTHING_SHUT): Point => {
  const nextX = collides(building, x + dx, y, shut) ? x : x + dx
  const nextY = collides(building, nextX, y + dy, shut) ? y : y + dy
  return { x: nextX, y: nextY }
}

export const float = ({ width, height }: Building, { x, y }: Point, dx: number, dy: number): Point => ({
  x: Math.min(width, Math.max(0, x + dx)),
  y: Math.min(height, Math.max(0, y + dy)),
})
