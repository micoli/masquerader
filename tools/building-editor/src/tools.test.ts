import { describe, expect, it } from 'vitest'
import type { BuildingJson } from '../../../src/shared/building/buildingSchema'
import { turned } from './edits'
import { anchorOf, click, type ToolOptions } from './tools'

const building = {
  id: 'test',
  width: 30,
  height: 30,
  spawnRoom: 'hall',
  universe: 'historical',
  wallSkin: 'plaster',
  icon: '',
  rooms: { hall: { x: 2, y: 2, width: 8, height: 6 } },
  corridors: [],
  doors: [],
  templates: [],
  passages: [[]],
  sabotage: { lights: [], boiler: [], communications: [] },
  furnishings: [],
} as unknown as BuildingJson

const vent: ToolOptions = { tool: 'vent', model: 'chair', turn: 0, kind: 'wires', sabotage: 'lights', passage: 0 }

describe('placing with the pointer', () => {
  it('refuses a cell outside the floor when no neighbour is within reach', () => {
    const outcome = click(building, vent, { x: 1, y: 4 }, null, { x: 1.95, y: 4.5 }, 0.01)
    expect(outcome.json).toBe(building)
  })

  it('goes to the neighbouring cell within reach when the cell under the pointer does not take it', () => {
    const outcome = click(building, vent, { x: 1, y: 4 }, null, { x: 1.95, y: 4.5 }, 0.1)
    expect(outcome.json).not.toBe(building)
    expect(JSON.stringify(outcome.json.passages)).toContain('"x":2')
  })
})

describe('placing furniture', () => {
  const sofa: ToolOptions = { ...vent, tool: 'furniture', model: 'sofa' }

  it('anchors on the nearest half cell', () => {
    expect(anchorOf({ x: 4.1, y: 4.6 })).toEqual({ x: 3.5, y: 4 })
  })

  it('swaps the footprint of a model turned sideways, and back', () => {
    const { json } = click(building, sofa, { x: 3.5, y: 4 }, null)
    expect(json.furnishings[0]).toMatchObject({ x: 3.5, y: 4, width: 2 })
    expect(turned(json, 0, 5).furnishings[0]).toMatchObject({ turn: 5, width: 1, height: 2 })
    expect(turned(turned(json, 0, 5), 0, 1).furnishings[0]).toMatchObject({ turn: 1, width: 2, height: 1 })
  })
})
