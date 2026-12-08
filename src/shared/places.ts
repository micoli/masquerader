import { ROOMS } from './map'
import type { Point } from './types'

export type Room = keyof typeof ROOMS

export interface Place extends Point {
  room: Room
}

const INSET = 1.5

export const place = (room: Room, right = false, bottom = false): Place => {
  const { x, y, width, height } = ROOMS[room]
  return { room, x: right ? x + width - INSET : x + INSET, y: bottom ? y + height - INSET : y + INSET }
}
