import { describe, expect, it } from 'vitest'
import { compile, fromJson } from '../building/building'
import type { BuildingJson } from '../building/buildingSchema'
import manor from '../building/buildings/manor.json'
import { PLAYER_RADIUS } from '../core/config'
import { collides, move } from './movement'
import { findPath } from './path'

const base = { ...(manor as unknown as BuildingJson), screens: [] }

const building = (rooms: BuildingJson['rooms']) =>
  compile(
    fromJson({
      ...base,
      rooms,
      spawnRoom: 'hall',
      corridors: [],
      doors: [],
      templates: [],
      passages: [],
      sabotage: { lights: [], boiler: [], communications: [] },
      furnishings: [],
    }),
  )

const box = building({ hall: { x: 4, y: 4, width: 8, height: 6 } })
const wedge = building({
  hall: {
    points: [
      [4, 4],
      [14, 4],
      [14, 14],
    ],
  },
})

describe('collides', () => {
  it('keeps the circle of a player off a straight wall', () => {
    expect(collides(box, 5, 7)).toBe(false)
    expect(collides(box, 4 + PLAYER_RADIUS - 0.05, 7)).toBe(true)
    expect(collides(box, 4 + PLAYER_RADIUS + 0.05, 7)).toBe(false)
  })

  it('refuses a point outside the floor', () => {
    expect(collides(box, 2, 2)).toBe(true)
  })

  it('keeps the circle off the face of an oblique wall, half a cell from its line', () => {
    expect(collides(wedge, 11, 7)).toBe(false)
    expect(collides(wedge, 8.5, 8.5)).toBe(true)
    expect(collides(wedge, 8.9, 8.1)).toBe(true)
    expect(collides(wedge, 9.2, 7.8)).toBe(false)
  })
})

describe('move', () => {
  it('walks freely in the open', () => {
    expect(move(box, { x: 6, y: 6 }, 0.1, 0.05)).toEqual({ x: 6.1, y: 6.05 })
  })

  it('stops against a straight wall and keeps sliding along it', () => {
    const slid = move(box, { x: 4.35, y: 6 }, -0.1, 0.1)
    expect(slid.x).toBeGreaterThanOrEqual(4 + PLAYER_RADIUS - 1e-6)
    expect(slid.y).toBeCloseTo(6.1, 5)
  })

  it('slides along an oblique wall instead of sticking to it', () => {
    let at = { x: 11, y: 5 }
    for (let i = 0; i < 40; i++) at = move(wedge, at, 0.05, 0.05)
    expect(at.x).toBeGreaterThan(11.5)
    expect(collides(wedge, at.x, at.y)).toBe(false)
  })

  it('never enters the wall whatever the direction', () => {
    let at = { x: 8, y: 6 }
    for (let i = 0; i < 400; i++) {
      const angle = (i * 0.37) % (Math.PI * 2)
      at = move(wedge, at, Math.cos(angle) * 0.1, Math.sin(angle) * 0.1)
      expect(collides(wedge, at.x, at.y)).toBe(false)
    }
  })
})

describe('findPath', () => {
  it('goes around a notch of an L', () => {
    const l = building({
      hall: {
        points: [
          [2, 2],
          [10, 2],
          [10, 5],
          [5, 5],
          [5, 10],
          [2, 10],
        ],
      },
    })
    const path = findPath(l, { x: 8.5, y: 3.5 }, { x: 3.5, y: 8.5 })
    expect(path.length).toBeGreaterThan(0)
    path.forEach(({ x, y }) => expect(collides(l, x, y)).toBe(false))
  })

  it('finds nothing in a sliver too narrow for a player', () => {
    const sliver = building({
      hall: {
        points: [
          [4, 4],
          [14, 4],
          [14, 4.5],
        ],
      },
    })
    expect(findPath(sliver, { x: 5.5, y: 4.5 }, { x: 13.5, y: 4.5 })).toEqual([])
  })
})
