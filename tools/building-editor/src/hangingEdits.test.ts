import { describe, expect, it } from 'vitest'
import type { BuildingJson } from '../../../src/shared/building/buildingSchema'
import { nudged } from './doorEdits'
import { remove, renameRoom, rotate } from './edits'
import { click, type ToolOptions } from './tools'

const building = {
  id: 'test',
  width: 30,
  height: 30,
  spawnRoom: 'hall',
  universe: 'historical',
  wallSkin: 'plaster',
  icon: '',
  rooms: {
    hall: {
      points: [
        [2.6, 2.6],
        [10.4, 2.6],
        [10.4, 8.4],
        [2.6, 8.4],
      ],
    },
  },
  corridors: [],
  doors: [],
  templates: [],
  passages: [[]],
  sabotage: { lights: [], boiler: [], communications: [] },
  furnishings: [{ kind: 'hanging', model: 'painting-portrait', room: 'hall', at: [5, 2.6], side: 'in' }],
} as unknown as BuildingJson

const paint: ToolOptions = { tool: 'furniture', model: 'painting-landscape', turn: 0, kind: 'wires', sabotage: 'lights', passage: 0 }

describe('hangings in the editor', () => {
  it('hangs a painting on the wall nearest to the click, on the side clicked', () => {
    const inside = click(building, paint, { x: 7, y: 3 }, null, { x: 7.5, y: 3.2 }, 0)
    expect(inside.json.furnishings.at(-1)).toEqual({
      kind: 'hanging',
      model: 'painting-landscape',
      room: 'hall',
      at: [7.5, 2.6],
      side: 'in',
    })
    const outside = click(building, paint, { x: 7, y: 2 }, null, { x: 7.5, y: 2.2 }, 0)
    expect(outside.json.furnishings.at(-1)).toMatchObject({ side: 'out' })
  })

  it('refuses to hang a painting far from every wall', () => {
    const outcome = click(building, paint, { x: 6, y: 5 }, null, { x: 6.5, y: 5.5 }, 0)
    expect(outcome.json).toBe(building)
  })

  it('turns to the other face of the wall', () => {
    expect(rotate(building, 0).furnishings[0]).toMatchObject({ side: 'out' })
    expect(rotate(rotate(building, 0), 0).furnishings[0]).toMatchObject({ side: 'in' })
  })

  it('slides along its wall with the arrow keys', () => {
    expect(nudged(building, { type: 'furnishing', index: 0 }, { x: 1, y: 0 }, false).furnishings[0]).toMatchObject({ at: [6, 2.6] })
  })

  it('follows its room when renamed and goes with it when removed', () => {
    expect(renameRoom(building, 'hall', 'lounge').furnishings[0]).toMatchObject({ room: 'lounge' })
    expect(remove(building, { type: 'room', name: 'hall' }).furnishings).toEqual([])
  })
})
