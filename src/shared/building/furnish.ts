import type { Point } from '../core/types'
import type { Skins } from './buildingSchema'

export interface Rect {
  x: number
  y: number
  width: number
  height: number
}

// A rectangle, or the polygon it is the bounding box of when `points` is set.
export interface Area extends Rect, Skins {
  points?: Point[]
}

export type Room = string

// Where a player stands to use a station: `prop` is the cell of the prop it faces.
export interface Place extends Point {
  room: Room
  prop?: Point
  turn?: number
}

export interface Prop extends Point {
  model: string
  turn: number
  lift: number
  cells: Point[]
}

export const rect = (x: number, y: number, width: number, height: number): Rect => ({ x, y, width, height })

export const centerOf = ({ x, y, width, height }: Rect): Point => ({ x: x + width / 2, y: y + height / 2 })

// Models face south by default; a turn is a number of 24ths of a full turn, counterclockwise.
export const TURN_STEPS = 24
export const QUARTER_TURN = TURN_STEPS / 4

export const SOUTH = 0
export const EAST = QUARTER_TURN
export const NORTH = QUARTER_TURN * 2
export const WEST = QUARTER_TURN * 3

export const wrapTurn = (turn: number): number => ((turn % TURN_STEPS) + TURN_STEPS) % TURN_STEPS

export const angleOf = (turn: number): number => (turn * 2 * Math.PI) / TURN_STEPS

// Whether a footprint lies across, the model facing closer to east or west than to south or north.
export const isSideways = (turn = SOUTH): boolean => Math.round(wrapTurn(turn) / QUARTER_TURN) % 2 === 1

const ALONG_AXIS = Math.sin(Math.PI / 8)

const toNeighbour = (value: number) => (Math.abs(value) > ALONG_AXIS ? Math.sign(value) : 0)

// The cell a prop that faces this way looks at, among its eight neighbours.
export const frontOf = (turn = SOUTH): Point => ({ x: toNeighbour(Math.sin(angleOf(turn))), y: toNeighbour(Math.cos(angleOf(turn))) })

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
