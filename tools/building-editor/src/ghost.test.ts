import { describe, expect, it } from 'vitest'
import type { BuildingJson } from '../../../src/shared/building/buildingSchema'
import { ghostOf } from './ghost'

const building = {
  rooms: { hall: { x: 0, y: 0, width: 6, height: 4 } },
  doors: [{ room: 'hall', from: [6, 1], to: [6, 3] }],
  furnishings: [{ kind: 'hanging', model: 'painting', room: 'hall', at: [3, 0], side: 'in' }],
} as unknown as BuildingJson

describe('ghostOf', () => {
  it('draws a door along its segment', () => {
    expect(ghostOf(building, { type: 'door', index: 0 })).toEqual([
      { x: 6, y: 1 },
      { x: 6, y: 3 },
    ])
  })

  it('draws a hanging against its wall, on the side it faces', () => {
    const outline = ghostOf(building, { type: 'furnishing', index: 0 })!
    expect(outline).toHaveLength(4)
    expect(outline.map(({ x }) => x).sort()).toEqual([2.5, 2.5, 3.5, 3.5])
    expect(outline.every(({ y }) => y >= 0)).toBe(true)
  })

  it('draws nothing for the other items', () => {
    expect(ghostOf(building, { type: 'room', name: 'hall' })).toBeUndefined()
  })
})
