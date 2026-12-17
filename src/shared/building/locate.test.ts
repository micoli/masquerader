import { describe, expect, it } from 'vitest'
import { BUILDINGS, type Building } from './building'
import { FIXTURE } from './building.fixture'
import { cellsOf, contains } from './geometry'
import { doorLinks, locate, nextTo } from './locate'

describe('locate', () => {
  it('names the room around a point', () => {
    expect(locate(FIXTURE, { x: 5, y: 4 })).toEqual({ room: 'library' })
  })

  it('names the rooms on both ends of a corridor', () => {
    expect(locate(FIXTURE, { x: 11, y: 5 })).toEqual({ between: ['library', 'gallery'] })
    expect(locate(FIXTURE, { x: 5, y: 9 })).toEqual({ between: ['library', 'kitchen'] })
  })

  it('finds nothing inside a wall', () => {
    expect(locate(FIXTURE, { x: 12, y: 9 })).toBeNull()
  })

  it('links every corridor of every building but the maze to at least two rooms', () => {
    Object.values(BUILDINGS)
      .filter(({ id }) => id !== 'garden')
      .forEach((building) =>
        building.corridors.forEach((corridor) => {
          // A corridor may run into the rooms it links.
          const outside = cellsOf(corridor)
            .map(({ x, y }) => ({ x: x + 0.5, y: y + 0.5 }))
            .find(({ x, y }) => !Object.values(building.rooms).some((room) => contains(room, x, y)))
          if (!outside) return
          const place = locate(building, outside)
          expect(place && 'between' in place && place.between.length).toBeGreaterThanOrEqual(2)
        }),
      )
  })
})

describe('doorLinks', () => {
  const room = (x: number) => ({ x, y: 0, width: 4, height: 4 })
  const building = (doors: { room: string; from: { x: number; y: number }; to: { x: number; y: number } }[]) =>
    ({ rooms: { a: room(0), b: room(4), c: room(10) }, corridors: [], doors }) as unknown as Building

  it('links the two rooms a door opens between', () => {
    const open = building([{ room: 'a', from: { x: 4, y: 1 }, to: { x: 4, y: 2 } }])
    expect(doorLinks(open)).toEqual([['a', 'b']])
  })

  it('links nothing for a door on the outside of a room', () => {
    expect(doorLinks(building([{ room: 'a', from: { x: 0, y: 1 }, to: { x: 0, y: 2 } }]))).toEqual([])
  })

  it('makes rooms joined by a door next to each other, and others not', () => {
    const open = building([{ room: 'a', from: { x: 4, y: 1 }, to: { x: 4, y: 2 } }])
    const [a, b, c] = ['a', 'b', 'c'].map((name) => ({ room: name }))
    const spots = [a!, b!, c!]
    expect(nextTo(spots, a!, b!)).toBe(false)
    expect(nextTo(spots, a!, b!, doorLinks(open))).toBe(true)
    expect(nextTo(spots, a!, c!, doorLinks(open))).toBe(false)
  })
})
