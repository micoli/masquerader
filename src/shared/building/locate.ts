import type { Point, Spot } from '../core/types'
import type { Building } from './building'
import type { Area, Room } from './furnish'
import { cellsOf, contains } from './geometry'
import { distanceToSegment, edgesOf } from './walls'

export type Whereabouts = Spot | null

const gap = (a: number, aSize: number, b: number, bSize: number) => Math.max(b - (a + aSize), a - (b + bSize))

const key = ({ x, y }: Point) => `${x},${y}`

const NEXT_TO = [
  { x: 0, y: 0 },
  { x: 1, y: 0 },
  { x: -1, y: 0 },
  { x: 0, y: 1 },
  { x: 0, y: -1 },
]

const cellKeys = new WeakMap<Area, Set<string>>()

const keysOf = (area: Area): Set<string> => {
  const known = cellKeys.get(area) ?? new Set(cellsOf(area).map(key))
  cellKeys.set(area, known)
  return known
}

// For polygons: a cell of the corridor shares a side with a cell of the room, or is one.
const touchesByCells = (room: Area, corridor: Area): boolean => {
  const mine = keysOf(room)
  return cellsOf(corridor).some((cell) => NEXT_TO.some(({ x, y }) => mine.has(key({ x: cell.x + x, y: cell.y + y }))))
}

const linkedRooms = new WeakMap<Record<Room, Area>, Map<Area, Room[]>>()

const linked = (rooms: Record<Room, Area>, corridor: Area): Room[] => {
  const byCorridor = linkedRooms.get(rooms) ?? new Map<Area, Room[]>()
  linkedRooms.set(rooms, byCorridor)
  const known = byCorridor.get(corridor) ?? touching(rooms, corridor)
  byCorridor.set(corridor, known)
  return known
}

// Rooms sharing a side with the corridor; a corner touch does not count.
const touching = (rooms: Record<Room, Area>, corridor: Area): Room[] =>
  Object.keys(rooms).filter((name) => {
    const room = rooms[name]!
    if (room.points || corridor.points) return touchesByCells(room, corridor)
    const gapX = gap(room.x, room.width, corridor.x, corridor.width)
    const gapY = gap(room.y, room.height, corridor.y, corridor.height)
    return (gapX < 0 && gapY <= 0) || (gapY < 0 && gapX <= 0)
  })

export const locate = ({ rooms, corridors }: Pick<Building, 'rooms' | 'corridors'>, point: Point): Whereabouts => {
  const room = Object.keys(rooms).find((name) => contains(rooms[name]!, point.x, point.y))
  if (room) return { room }
  const corridor = corridors.find((candidate) => contains(candidate, point.x, point.y))
  return corridor ? { between: linked(rooms, corridor) } : null
}

// Every room and corridor of the building, a corridor once per pair of rooms it links.
export const spots = ({ rooms, corridors }: Pick<Building, 'rooms' | 'corridors'>): Spot[] => {
  const all: Spot[] = Object.keys(rooms).map((room) => ({ room }))
  corridors.forEach((corridor) => {
    const spot = { between: linked(rooms, corridor) }
    if (!all.some((known) => sameSpot(known, spot))) all.push(spot)
  })
  return all
}

const roomsOf = (spot: Spot) => ('room' in spot ? [spot.room] : spot.between)

export const sameSpot = (a: Spot, b: Spot): boolean =>
  'room' in a ? 'room' in b && a.room === b.room : 'between' in b && a.between.join() === b.between.join()

// A corridor touches the rooms it links: being seen in it does not belie being in one of them.
export const nearSpot = (a: Spot, b: Spot): boolean =>
  sameSpot(a, b) || ('room' in a !== 'room' in b && roomsOf(a).some((room) => roomsOf(b).includes(room)))

const DOOR_REACH = 0.05

export type DoorLink = [Room, Room]

const links = new WeakMap<Building['doors'], { rooms: Building['rooms']; found: DoorLink[] }>()

// The pairs of rooms a door opens between: its ends lie along a side of the room it belongs to and of another room.
export const doorLinks = (building: Building): DoorLink[] => {
  const known = links.get(building.doors)
  if (known?.rooms === building.rooms) return known.found
  const found = new Map<string, DoorLink>()
  building.doors.forEach(({ room, from, to }) => {
    Object.entries(building.rooms).forEach(([other, area]) => {
      if (other === room) return
      const along = edgesOf(area).some((edge) => distanceToSegment(edge, from) <= DOOR_REACH && distanceToSegment(edge, to) <= DOOR_REACH)
      if (!along) return
      const pair = [room, other].sort() as DoorLink
      found.set(pair.join(), pair)
    })
  })
  const all = [...found.values()]
  links.set(building.doors, { rooms: building.rooms, found: all })
  return all
}

const opensBetween = (doors: DoorLink[], a: Spot, b: Spot) =>
  roomsOf(a).some((x) => roomsOf(b).some((y) => x !== y && doors.some(([p, q]) => (p === x && q === y) || (p === y && q === x))))

// Within one corridor, or one door, of each other: a player can go from one to the other in an instant.
export const nextTo = (all: Spot[], a: Spot, b: Spot, doors: DoorLink[] = []): boolean =>
  nearSpot(a, b) || opensBetween(doors, a, b) || all.some((spot) => 'between' in spot && nearSpot(a, spot) && nearSpot(spot, b))
