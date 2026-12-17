import { describe, expect, it } from 'vitest'
import type { ShapeJson } from './buildingSchema'
import { hangingProp, hungOn, onWall, wallNear } from './hangings'

const room: ShapeJson = {
  points: [
    [0.6, 0.6],
    [10.4, 0.6],
    [10.4, 8.4],
    [0.6, 8.4],
  ],
}
const rect: ShapeJson = { x: 1, y: 1, width: 9, height: 7 }

describe('hungOn', () => {
  it('stands on the inner face of a thick wall, looking into the room', () => {
    const hung = hungOn(room, { x: 5, y: 0.6 }, 'in')
    expect(hung.x).toBeCloseTo(5)
    expect(hung.y).toBeCloseTo(1.14)
    expect(hung.facing.y).toBeCloseTo(1)
  })

  it('stands on the other face of the wall, looking away from the room', () => {
    const hung = hungOn(room, { x: 5, y: 0.6 }, 'out')
    expect(hung.y).toBeCloseTo(0.06)
    expect(hung.facing.y).toBeCloseTo(-1)
  })

  it('sticks to the side of a rectangle without thickness', () => {
    expect(hungOn(rect, { x: 5, y: 1 }, 'in').y).toBeCloseTo(1.04)
  })

  it('slides back onto the wall when its point is off it', () => {
    expect(hungOn(room, { x: 5, y: 3 }, 'in').y).toBeCloseTo(1.14)
  })
})

describe('hangingProp', () => {
  const turnOf = (side: 'in' | 'out', at: [number, number]) =>
    hangingProp({ kind: 'hanging', model: 'painting-portrait', room: 'r', at, side }, room).turn

  it('turns a quarter for every quarter of the circle it looks round', () => {
    expect(turnOf('in', [5, 0.6])).toBeCloseTo(0)
    expect(turnOf('in', [0.6, 4])).toBeCloseTo(6)
    expect(turnOf('out', [5, 0.6])).toBeCloseTo(12)
    expect(Math.abs(turnOf('out', [0.6, 4]))).toBeCloseTo(6)
  })

  it('is lifted off the floor and blocks nothing', () => {
    const prop = hangingProp({ kind: 'hanging', model: 'painting-portrait', room: 'r', at: [5, 0.6], side: 'in' }, room)
    expect(prop.lift).toBe(0.25)
    expect(prop.cells).toEqual([])
  })
})

describe('wallNear', () => {
  const rooms = { hall: room }

  it('tells which side of the wall the pointer is on', () => {
    expect(wallNear(rooms, { x: 5, y: 1 }, 1.5)).toEqual({ room: 'hall', at: [5, 0.6], side: 'in' })
    expect(wallNear(rooms, { x: 5, y: 0.2 }, 1.5)).toEqual({ room: 'hall', at: [5, 0.6], side: 'out' })
  })

  it('finds nothing far from a wall', () => {
    expect(wallNear(rooms, { x: 5, y: 4 }, 1.5)).toBeNull()
  })
})

describe('onWall', () => {
  it('keeps a point of the outline within the side', () => {
    expect(onWall(room, { x: 12, y: 0.6 })).toEqual([10.4, 0.6])
  })
})
