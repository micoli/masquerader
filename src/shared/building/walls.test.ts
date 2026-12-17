import { describe, expect, it } from 'vitest'
import type { Area } from './furnish'
import { wallsOf } from './walls'

const left: Area = { x: 0, y: 0, width: 4, height: 4 }
const right: Area = { x: 4, y: 0, width: 4, height: 4 }
const between = (walls: ReturnType<typeof wallsOf>) => walls.filter(({ divides }) => divides)

describe('wallsOf', () => {
  it('leaves two touching areas open without a partition', () => {
    expect(between(wallsOf([left, right]))).toHaveLength(0)
  })

  it('puts a thick wall between two touching rooms', () => {
    const walls = between(wallsOf([left, right], { rooms: [left, right], gaps: [] }))
    expect(walls).toHaveLength(1)
    expect(walls[0]!.thick).toBe(true)
    expect([walls[0]!.a.y, walls[0]!.b.y].sort()).toEqual([0, 4])
    expect(walls[0]!.a.x).toBe(4)
  })

  it('opens the wall where a door runs along it', () => {
    const gaps = [{ a: { x: 4, y: 1 }, b: { x: 4, y: 3 } }]
    const walls = between(wallsOf([left, right], { rooms: [left, right], gaps }))
    expect(walls.map(({ a, b }) => [a.y, b.y].sort())).toEqual([
      [0, 1],
      [3, 4],
    ])
  })

  it('keeps a corridor open onto a room', () => {
    expect(between(wallsOf([left, right], { rooms: [left], gaps: [] }))).toHaveLength(0)
  })
})
