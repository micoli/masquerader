import { building, type Building } from './building'
import type { Rect, Room } from './furnish'
import { PLAYER_RADIUS } from '../core/config'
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

// Sight tests ask for the shut cells many times a tick, and a building never changes once compiled.
const cache = new WeakMap<Building, Map<Room, Shut>>()

export const shutBy = (room: Room | null | undefined, within: Building = building()): Shut => {
  if (!room) return NOTHING_SHUT
  const rooms = cache.get(within) ?? new Map<Room, Shut>()
  cache.set(within, rooms)
  const shut = rooms.get(room) ?? new Set(doorsOf(room, within).map(({ x, y }) => y * within.width + x))
  rooms.set(room, shut)
  return shut
}

// Where a player touching a closing door ends up: inside the room if standing in it, else just clear on their own side.
export const clearOf = (position: Point, doors: Door[]): Point => {
  const standing = doors.find(({ x, y }) => Math.floor(position.x) === x && Math.floor(position.y) === y)
  if (standing) return standing.inside
  const gap = ({ x, y }: Door) => Math.hypot(position.x - x - 0.5, position.y - y - 0.5)
  const [nearest] = [...doors].sort((a, b) => gap(a) - gap(b))
  const axis = nearest!.inside.x === nearest!.x + 0.5 ? 'y' : 'x'
  const centre = nearest![axis] + 0.5
  const side = Math.sign(position[axis] - centre)
  return { x: position.x, y: position.y, [axis]: centre + side * (0.5 + PLAYER_RADIUS + 0.01) }
}

export const isShut = (shut: Shut, x: number, y: number): boolean => shut.has(Math.floor(y) * building().width + Math.floor(x))
