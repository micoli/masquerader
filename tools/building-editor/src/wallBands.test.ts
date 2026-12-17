import { describe, expect, it } from 'vitest'
import type { Area } from '../../../src/shared/building/furnish'
import { wallsOf } from '../../../src/shared/building/walls'
import { bandsOf } from './wallBands'

const polygon: Area = {
  x: 2,
  y: 2,
  width: 4,
  height: 4,
  points: [
    { x: 2, y: 2 },
    { x: 6, y: 2 },
    { x: 6, y: 6 },
    { x: 2, y: 6 },
  ],
}
const rectangle: Area = { x: 2, y: 2, width: 4, height: 4 }

const bounds = (corners: { x: number; y: number }[]) => ({
  minX: Math.min(...corners.map((c) => c.x)),
  maxX: Math.max(...corners.map((c) => c.x)),
})

describe('bandsOf', () => {
  it('spreads a polygon wall half over the floor and half outside', () => {
    const areas = [polygon]
    const bands = bandsOf({ areas, walls: wallsOf(areas) })
    const west = bands.filter(({ corners }) => corners.every(({ x }) => x >= 1.5 && x <= 2.5) && corners.some(({ y }) => y > 6))
    expect(west.map(({ side }) => side).sort()).toEqual(['floor', 'outside'])
    const outside = west.find(({ side }) => side === 'outside')!
    expect(bounds(outside.corners)).toEqual({ minX: 1.5, maxX: 2 })
  })

  it('puts a rectangle wall outside only', () => {
    const areas = [rectangle]
    const bands = bandsOf({ areas, walls: wallsOf(areas) })
    expect(bands).toHaveLength(4)
    expect(new Set(bands.map(({ side }) => side))).toEqual(new Set(['outside']))
  })
})
