import type { Point } from '../core/types'

export interface Rect {
  x: number
  y: number
  width: number
  height: number
}

export type Room = string

export interface Place extends Point {
  room: Room
}

export interface Prop extends Point {
  model: string
  turn: number
  lift: number
  cells: Point[]
}

export const rect = (x: number, y: number, width: number, height: number): Rect => ({ x, y, width, height })

export const centerOf = ({ x, y, width, height }: Rect): Point => ({ x: x + width / 2, y: y + height / 2 })

// Models face south by default; each quarter turn rotates them counterclockwise.
export const SOUTH = 0
export const EAST = 1
export const NORTH = 2
export const WEST = 3

const INSET = 1.5

export const placer =
  (rooms: Record<Room, Rect>) =>
  (room: Room, right = false, bottom = false): Place => {
    const { x, y, width, height } = rooms[room]
    return { room, x: right ? x + width - INSET : x + INSET, y: bottom ? y + height - INSET : y + INSET }
  }

export const ornament = (model: string, x: number, y: number, turn = SOUTH, lift = 0): Prop => ({
  model,
  x,
  y,
  turn,
  lift,
  cells: [],
})

// Placed by its top-left cell; it blocks every cell it covers.
export const furniture = (model: string, x: number, y: number, turn = SOUTH, width = 1, height = 1): Prop => ({
  ...ornament(model, x + width / 2, y + height / 2, turn),
  cells: Array.from({ length: width * height }, (_, i) => ({ x: x + (i % width), y: y + Math.floor(i / width) })),
})

// Only the north and west walls face the camera.
export const northWall = (model: string, room: Rect, x: number) => ornament(model, x, room.y + 0.04, SOUTH, 0.25)
export const westWall = (model: string, room: Rect, y: number) => ornament(model, room.x + 0.04, y, EAST, 0.25)
