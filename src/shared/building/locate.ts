import type { Building } from './building'
import type { Rect, Room } from './furnish'
import type { Point, Spot } from '../core/types'

export type Whereabouts = Spot | null

const contains = ({ x, y, width, height }: Rect, point: Point) =>
  point.x >= x && point.x < x + width && point.y >= y && point.y < y + height

const gap = (a: number, aSize: number, b: number, bSize: number) => Math.max(b - (a + aSize), a - (b + bSize))

// Rooms sharing a side with the corridor; a corner touch does not count.
const linked = (rooms: Record<Room, Rect>, corridor: Rect): Room[] =>
  Object.keys(rooms).filter((name) => {
    const room = rooms[name]!
    const gapX = gap(room.x, room.width, corridor.x, corridor.width)
    const gapY = gap(room.y, room.height, corridor.y, corridor.height)
    return (gapX < 0 && gapY <= 0) || (gapY < 0 && gapX <= 0)
  })

export const locate = ({ rooms, corridors }: Pick<Building, 'rooms' | 'corridors'>, point: Point): Whereabouts => {
  const room = Object.keys(rooms).find((name) => contains(rooms[name]!, point))
  if (room) return { room }
  const corridor = corridors.find((candidate) => contains(candidate, point))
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

// Within one corridor of each other: a player can go from one to the other in an instant.
export const nextTo = (all: Spot[], a: Spot, b: Spot): boolean =>
  nearSpot(a, b) || all.some((spot) => 'between' in spot && nearSpot(a, spot) && nearSpot(spot, b))
