import { building, type Building } from './building'
import type { Rect, Room } from './furnish'
import type { Point } from '../core/types'

// Cell indexes closed by shut doors.
export type Shut = ReadonlySet<number>

export const NOTHING_SHUT: Shut = new Set()

export interface Door extends Point {
  inside: Point
}

const NEIGHBOURS = [
  { x: 1, y: 0 },
  { x: -1, y: 0 },
  { x: 0, y: 1 },
  { x: 0, y: -1 },
]

const contains = (r: Rect, { x, y }: Point) => x >= r.x && x < r.x + r.width && y >= r.y && y < r.y + r.height

// A door is any floor cell just outside the room: no building has to declare them.
export const doorsOf = (room: Room, { rooms, floor, width }: Building = building()): Door[] => {
  const area = rooms[room]
  if (!area) return []
  return floor.flatMap((isFloor, index) => {
    const cell = { x: index % width, y: Math.floor(index / width) }
    if (!isFloor || contains(area, cell)) return []
    const step = NEIGHBOURS.find(({ x, y }) => contains(area, { x: cell.x + x, y: cell.y + y }))
    if (!step) return []
    return [{ ...cell, inside: { x: cell.x + step.x + 0.5, y: cell.y + step.y + 0.5 } }]
  })
}

export const shutBy = (room: Room | null | undefined, within: Building = building()): Shut =>
  room ? new Set(doorsOf(room, within).map(({ x, y }) => y * within.width + x)) : NOTHING_SHUT

export const isShut = (shut: Shut, x: number, y: number): boolean => shut.has(Math.floor(y) * building().width + Math.floor(x))
