import { describe, expect, it } from 'vitest'
import type { BuildingJson } from '../../../src/shared/building/buildingSchema'
import { framed } from './bounds'

const building = {
  width: 10,
  height: 8,
  rooms: {
    hall: {
      points: [
        [-2.5, -1],
        [4, -1],
        [4, 3],
        [-2.5, 3],
      ],
    },
  },
  corridors: [{ x: 4, y: 0, width: 3, height: 1 }],
  doors: [{ room: 'hall', from: [4, 0], to: [4, 2] }],
  templates: [{ kind: 'wires', stations: [{ x: 0, y: 0 }] }],
  passages: [],
  sabotage: { lights: [], boiler: [], communications: [] },
  furnishings: [{ kind: 'furniture', model: 'chair', x: 1, y: 1 }],
} as unknown as BuildingJson

describe('framed', () => {
  it('moves everything to non-negative coordinates by whole cells', () => {
    const { json, shift } = framed(building)
    expect(shift).toEqual({ x: 4, y: 2 })
    expect(json.rooms.hall).toEqual({
      points: [
        [1.5, 1],
        [8, 1],
        [8, 5],
        [1.5, 5],
      ],
    })
    expect(json.corridors[0]).toEqual({ x: 8, y: 2, width: 3, height: 1 })
    expect(json.doors[0]).toEqual({ room: 'hall', from: [8, 2], to: [8, 4] })
    expect(json.templates[0]!.stations[0]).toEqual({ x: 4, y: 2 })
    expect(json.furnishings[0]).toMatchObject({ x: 5, y: 3 })
  })

  it('grows the building to hold what sticks out', () => {
    const { json } = framed(building)
    expect([json.width, json.height]).toEqual([14, 10])
    const wide = framed({
      ...building,
      rooms: { hall: { x: 2, y: 2, width: 20, height: 12 } },
      corridors: [],
    })
    expect([wide.json.width, wide.json.height]).toEqual([23, 15])
  })

  it('leaves a building that already fits untouched', () => {
    const fits = {
      ...building,
      rooms: { hall: { x: 1, y: 1, width: 3, height: 3 } },
      corridors: [],
    }
    expect(framed(fits).json).toBe(fits)
  })
})
