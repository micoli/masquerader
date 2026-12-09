import type { Building } from './building'
import type { Rect, Room } from './furnish'
import type { Point } from '../core/types'

export type Whereabouts = { room: Room } | { between: Room[] } | null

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
