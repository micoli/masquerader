import { PLAYER_RADIUS } from '../core/config'
import type { Point } from '../core/types'
import type { Building, DoorDef } from './building'
import type { Room } from './furnish'
import { cellIn } from './geometry'
import { distanceToSegment } from './walls'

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

const EPSILON = 1e-9
// Doors set on a slanted side are rounded to a hundredth.
const ON_DOOR = 0.01

// How much of the segment lies inside the cell, by clipping it against the cell.
const lengthInCell = ({ from, to }: Pick<DoorDef, 'from' | 'to'>, cell: Point): number => {
  const dx = to.x - from.x
  const dy = to.y - from.y
  let start = 0
  let end = 1
  const clip = (p: number, q: number) => {
    if (Math.abs(p) < EPSILON) return q >= 0
    const t = q / p
    if (p < 0) start = Math.max(start, t)
    else end = Math.min(end, t)
    return start <= end
  }
  const inside = clip(-dx, from.x - cell.x) && clip(dx, cell.x + 1 - from.x) && clip(-dy, from.y - cell.y) && clip(dy, cell.y + 1 - from.y)
  return inside ? (end - start) * Math.hypot(dx, dy) : 0
}

const DIAGONALS = [
  { x: 1, y: 1 },
  { x: -1, y: 1 },
  { x: 1, y: -1 },
  { x: -1, y: -1 },
]

// A door closes the floor cells outside the room that its segment runs along, or that touch a cell of the room it runs through:
// a slanted door crosses cells on both sides of the outline.
export const doorsOf = (room: Room, { rooms, floor, width, doors }: Building): Door[] => {
  const area = rooms[room]
  const own = doors.filter((door) => door.room === room)
  if (!area || !own.length) return []
  // A door in the middle of a cell runs through its centre: the cell is the doorway, not part of the room.
  const onDoor = ({ x, y }: Point) =>
    own.some(({ from, to }) => distanceToSegment({ a: from, b: to }, { x: x + 0.5, y: y + 0.5 }) <= ON_DOOR)
  const inRoom = (cell: Point) => cellIn(area, cell.x, cell.y) && !onDoor(cell)
  const runsThrough = (cell: Point) => own.some((door) => lengthInCell(door, cell) > EPSILON)
  const besideDoor = (cell: Point) =>
    NEIGHBOURS.map(({ x, y }) => ({ x: cell.x + x, y: cell.y + y })).some((beside) => inRoom(beside) && runsThrough(beside))
  return floor.flatMap((isFloor, index) => {
    const cell = { x: index % width, y: Math.floor(index / width) }
    if (!isFloor || inRoom(cell)) return []
    if (!runsThrough(cell) && !besideDoor(cell)) return []
    const step = [...NEIGHBOURS, ...DIAGONALS].find(({ x, y }) => inRoom({ x: cell.x + x, y: cell.y + y }))
    if (!step) return []
    return [{ ...cell, inside: { x: cell.x + step.x + 0.5, y: cell.y + step.y + 0.5 } }]
  })
}

// Sight tests ask for the shut cells many times a tick, and a building never changes once compiled.
const cache = new WeakMap<Building['doors'], { rooms: Building['rooms']; shut: Map<Room, Shut> }>()

export const shutBy = (room: Room | null | undefined, within: Building): Shut => {
  if (!room) return NOTHING_SHUT
  const known = cache.get(within.doors)
  const entry = known?.rooms === within.rooms ? known : { rooms: within.rooms, shut: new Map<Room, Shut>() }
  cache.set(within.doors, entry)
  const rooms = entry.shut
  const shut = rooms.get(room) ?? new Set(doorsOf(room, within).map(({ x, y }) => y * within.width + x))
  rooms.set(room, shut)
  return shut
}

// Next to an oblique wall the centre of a cell may be taken: fall back to the closest free one around it.
const freeAround = (spot: Point, isFree: (point: Point) => boolean): Point => {
  if (isFree(spot)) return spot
  const distance = ({ x, y }: Point) => Math.hypot(x - spot.x, y - spot.y)
  const [closest] = [...NEIGHBOURS, ...DIAGONALS]
    .map(({ x, y }) => ({ x: spot.x + x, y: spot.y + y }))
    .filter(isFree)
    .sort((a, b) => distance(a) - distance(b))
  return closest ?? spot
}

// Where a player touching a closing door ends up: inside the room if standing in it, else just clear on their own side.
export const clearOf = (position: Point, doors: Door[], isFree: (point: Point) => boolean): Point => {
  const standing = doors.find(({ x, y }) => Math.floor(position.x) === x && Math.floor(position.y) === y)
  if (standing) return freeAround(standing.inside, isFree)
  const gap = ({ x, y }: Door) => Math.hypot(position.x - x - 0.5, position.y - y - 0.5)
  const [nearest] = [...doors].sort((a, b) => gap(a) - gap(b))
  const step = { x: nearest!.inside.x - nearest!.x - 0.5, y: nearest!.inside.y - nearest!.y - 0.5 }
  const apart = (axis: 'x' | 'y') => Math.abs(position[axis] - nearest![axis] - 0.5)
  const axis = step.x === 0 ? 'y' : step.y === 0 ? 'x' : apart('x') >= apart('y') ? 'x' : 'y'
  const centre = nearest![axis] + 0.5
  const side = Math.sign(position[axis] - centre)
  return { x: position.x, y: position.y, [axis]: centre + side * (0.5 + PLAYER_RADIUS + 0.01) }
}

export const isShut = ({ width }: Building, shut: Shut, x: number, y: number): boolean => shut.has(Math.floor(y) * width + Math.floor(x))
