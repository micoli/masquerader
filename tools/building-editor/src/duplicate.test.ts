import { describe, expect, it } from 'vitest'
import type { BuildingJson } from '../../../src/shared/building/buildingSchema'
import { duplicate } from './duplicate'
import { blankBuilding } from './edits'

const building: BuildingJson = {
  ...blankBuilding('test'),
  doors: [{ room: 'hall', from: [10, 6], to: [11, 6] }],
  furnishings: [{ kind: 'furniture', model: 'chair', x: 10, y: 8 }],
  templates: [
    {
      kind: 'delivery',
      stations: [
        { x: 12, y: 8 },
        { x: 12, y: 11 },
      ],
    },
  ],
  passages: [[{ x: 15, y: 9 }]],
}

describe('duplicate', () => {
  it('puts a copy of a piece of furniture next to it and selects it', () => {
    const { json, selection } = duplicate(building, { type: 'furnishing', index: 0 })
    expect(json.furnishings[1]).toEqual({ kind: 'furniture', model: 'chair', x: 11, y: 8 })
    expect(selection).toEqual({ type: 'furnishing', index: 1 })
  })

  it('copies a door along its side', () => {
    const { json } = duplicate(building, { type: 'door', index: 0 })
    expect(json.doors[1]).toEqual({ room: 'hall', from: [11, 6], to: [12, 6] })
  })

  it('copies every station of a delivery', () => {
    const { json, selection } = duplicate(building, { type: 'station', template: 0, step: 1 })
    expect(json.templates[1]!.stations).toEqual([
      { x: 13, y: 8 },
      { x: 13, y: 11 },
    ])
    expect(selection).toEqual({ type: 'station', template: 1, step: 1 })
  })

  it('adds the copy of a vent to its passage', () => {
    const { json } = duplicate(building, { type: 'vent', passage: 0, index: 0 })
    expect(json.passages[0]).toHaveLength(2)
  })

  it('leaves the building alone when there is no room for a copy', () => {
    const narrow = { ...building, rooms: { hall: { x: 10, y: 6, width: 1, height: 1 } } }
    const outcome = duplicate(narrow, { type: 'door', index: 0 })
    expect(outcome.json).toBe(narrow)
    expect(outcome.status).toBeDefined()
  })
})
