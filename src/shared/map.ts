import type { Point } from './types'

interface Rect {
  x: number
  y: number
  width: number
  height: number
}

const rect = (x: number, y: number, width: number, height: number): Rect => ({ x, y, width, height })

export const ROOMS = {
  library: rect(1, 1, 9, 7),
  gallery: rect(13, 1, 13, 7),
  conservatory: rect(29, 1, 9, 7),
  kitchen: rect(1, 11, 9, 8),
  ballroom: rect(13, 11, 13, 8),
  study: rect(29, 11, 9, 8),
  boilerRoom: rect(1, 22, 9, 7),
  diningRoom: rect(13, 22, 13, 7),
  chapel: rect(29, 22, 9, 7),
}

const CORRIDORS = [
  rect(10, 4, 3, 2),
  rect(26, 4, 3, 2),
  rect(4, 8, 2, 3),
  rect(18, 8, 2, 3),
  rect(33, 8, 2, 3),
  rect(10, 14, 3, 2),
  rect(4, 19, 2, 3),
  rect(18, 19, 2, 3),
  rect(33, 19, 2, 3),
  rect(10, 25, 3, 2),
  rect(26, 25, 3, 2),
]

export const MAP_WIDTH = 39
export const MAP_HEIGHT = 30

const AREAS = [...Object.values(ROOMS), ...CORRIDORS]

const GRID = Array.from({ length: MAP_HEIGHT }, (_, y) =>
  Array.from({ length: MAP_WIDTH }, (_, x) =>
    AREAS.some((area) => x >= area.x && x < area.x + area.width && y >= area.y && y < area.y + area.height),
  ),
)

export const isWall = (x: number, y: number): boolean => !GRID[Math.floor(y)]?.[Math.floor(x)]

export const centerOf = ({ x, y, width, height }: Rect): Point => ({ x: x + width / 2, y: y + height / 2 })

export const SPAWN = centerOf(ROOMS.ballroom)
