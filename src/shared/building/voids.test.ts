import { describe, expect, it } from 'vitest'
import { DEFAULT_BUILDING } from './building'
import type { Area } from './furnish'
import { insidePolygon } from './geometry'
import { voidsOf } from './voids'
import { wallsOf } from './walls'

const area = (x: number, y: number, width: number, height: number): Area => ({ x, y, width, height })
const voidsIn = (areas: Area[]) => voidsOf(wallsOf(areas), areas)

const ring = [area(0, 0, 10, 2), area(0, 8, 10, 2), area(0, 2, 2, 6), area(8, 2, 2, 6)]

describe('voidsOf', () => {
  it('finds nothing in a plain room', () => {
    expect(voidsIn([area(0, 0, 4, 4)])).toHaveLength(0)
  })

  it('finds the hole that floor closes in', () => {
    const [hole, ...others] = voidsIn(ring)
    expect(others).toHaveLength(0)
    expect(hole!.islands).toHaveLength(0)
    expect(Math.min(...hole!.outline.map(({ x }) => x))).toBe(2)
    expect(Math.max(...hole!.outline.map(({ x }) => x))).toBe(8)
  })

  it('keeps the floor standing inside a hole out of it', () => {
    const [hole] = voidsIn([...ring, area(4, 4, 2, 2)])
    expect(hole!.islands).toHaveLength(1)
  })

  it('closes the hole between library, gallery, kitchen and ballroom of the manor', () => {
    const { walls, areas } = DEFAULT_BUILDING!
    expect(voidsOf(walls, areas).some(({ outline }) => insidePolygon(outline, 10, 11) && insidePolygon(outline, 16, 10))).toBe(true)
  })
})
