import { describe, expect, it } from 'vitest'
import type { BuildingJson } from '../../../src/shared/building/buildingSchema'
import { draggedDoorEnd, dropped, endNear, nudged, nudgedDoorEnd, ornamentSpot, shifted, spanOf, withDoorSpan } from './doorEdits'

const building = (extra: Partial<BuildingJson> = {}): BuildingJson =>
  ({
    id: 'test',
    width: 30,
    height: 30,
    spawnRoom: 'hall',
    universe: 'historical',
    wallSkin: 'plaster',
    icon: '',
    rooms: { hall: { x: 2, y: 2, width: 8, height: 6 } },
    corridors: [{ x: 10, y: 3, width: 3, height: 2 }],
    doors: [{ room: 'hall', from: [10, 3], to: [10, 5] }],
    templates: [],
    passages: [],
    sabotage: { lights: [], boiler: [], communications: [] },
    furnishings: [],
    ...extra,
  }) as unknown as BuildingJson

const door = { type: 'door', index: 0 } as const

describe('door span', () => {
  it('reads the position and the width along the side', () => {
    expect(spanOf(building(), 0)).toMatchObject({ start: 1, width: 2, length: 6 })
  })

  it('sets the position and the width, inside the side and at least a cell wide', () => {
    expect(withDoorSpan(building(), 0, { width: 3 }).doors[0]).toMatchObject({ from: [10, 3], to: [10, 6] })
    expect(withDoorSpan(building(), 0, { start: 9 }).doors[0]).toMatchObject({ from: [10, 6], to: [10, 8] })
    expect(withDoorSpan(building(), 0, { width: 0 }).doors[0]).toMatchObject({ from: [10, 3], to: [10, 4] })
  })

  it('keeps the order of the ends of a door', () => {
    const reversed = building({ doors: [{ room: 'hall', from: [10, 5], to: [10, 3] }] })
    expect(withDoorSpan(reversed, 0, { start: 2 }).doors[0]).toMatchObject({ from: [10, 6], to: [10, 4] })
  })

  it('slides along its side with the arrows, whatever the direction of the push', () => {
    expect(shifted(building(), door, 0, 1).doors[0]).toMatchObject({ from: [10, 4], to: [10, 6] })
    expect(shifted(building(), door, 0, -5).doors[0]).toMatchObject({ from: [10, 2], to: [10, 4] })
    expect(shifted(building(), door, 1, 0).doors[0]).toEqual(building().doors[0])
  })

  it('resizes from the end it is dragged by and keeps the other end', () => {
    expect(draggedDoorEnd(building(), 0, 'high', { x: 10, y: 6.1 }).doors[0]).toMatchObject({ from: [10, 3], to: [10, 6] })
    expect(draggedDoorEnd(building(), 0, 'low', { x: 10, y: 2 }).doors[0]).toMatchObject({ from: [10, 2], to: [10, 5] })
    expect(draggedDoorEnd(building(), 0, 'low', { x: 10, y: 9 }).doors[0]).toMatchObject({ from: [10, 4], to: [10, 5] })
  })

  it('finds the end under a point', () => {
    expect(endNear(building(), 0, { x: 10.1, y: 3.1 })).toBe('low')
    expect(endNear(building(), 0, { x: 10, y: 4.9 })).toBe('high')
    expect(endNear(building(), 0, { x: 10, y: 4 })).toBeNull()
  })

  it('takes along the corridor corners lying on the ends it moves', () => {
    const [corridor] = draggedDoorEnd(building(), 0, 'high', { x: 10, y: 6 }).corridors as { points: [number, number][] }[]
    expect(corridor!.points).toContainEqual([10, 6])
    expect(corridor!.points).not.toContainEqual([10, 5])
    expect(corridor!.points).toContainEqual([10, 3])
  })

  it('leaves them when not welding', () => {
    expect(draggedDoorEnd(building(), 0, 'high', { x: 10, y: 6 }, false).corridors).toEqual(building().corridors)
  })
})

describe('nudging a door', () => {
  const down = { x: 0, y: 1 }

  it('slides by a cell, or half a cell with shift', () => {
    expect(nudged(building(), door, down, false).doors[0]).toMatchObject({ from: [10, 4], to: [10, 6] })
    expect(nudged(building(), door, down, true).doors[0]).toMatchObject({ from: [10, 3.5], to: [10, 5.5] })
  })

  it('does nothing for an arrow across its side', () => {
    expect(nudged(building(), door, { x: 1, y: 0 }, false).doors[0]).toMatchObject({ from: [10, 3], to: [10, 5] })
  })

  it('lands on the grid first when off it', () => {
    const offGrid = building({ doors: [{ room: 'hall', from: [10, 3.3], to: [10, 5.3] }] })
    expect(nudged(offGrid, door, down, false).doors[0]).toMatchObject({ from: [10, 4], to: [10, 6] })
  })

  it('stops where an end meets a point of its side', () => {
    const near = building({
      doors: [
        { room: 'hall', from: [10, 3], to: [10, 5] },
        { room: 'hall', from: [10, 5.5], to: [10, 7] },
      ],
    })
    expect(nudged(near, door, down, false).doors[0]).toMatchObject({ from: [10, 3.5], to: [10, 5.5] })
  })
})

describe('nudging an ornament', () => {
  const rugs = (extra: Partial<BuildingJson> = {}) =>
    building({
      furnishings: [
        { kind: 'ornament', model: 'rug-green', x: 5.3, y: 4.5 },
        { kind: 'furniture', model: 'table', x: 8, y: 4, width: 2, height: 1 },
      ],
      ...extra,
    })
  const rug = { type: 'furnishing', index: 0 } as const

  it('goes to the next line of the grid, or of the half cell grid with shift', () => {
    expect(nudged(rugs(), rug, { x: -1, y: 0 }, false).furnishings[0]).toMatchObject({ x: 5, y: 4.5 })
    expect(nudged(rugs(), rug, { x: 0, y: 1 }, true).furnishings[0]).toMatchObject({ x: 5.3, y: 5 })
  })

  it('stops on the centre of another piece of furniture', () => {
    expect(nudged(rugs(), rug, { x: 1, y: 0 }, false).furnishings[0]).toMatchObject({ x: 6, y: 4.5 })
    const near = rugs({
      furnishings: [
        { kind: 'ornament', model: 'rug-green', x: 5.3, y: 4.5 },
        { kind: 'furniture', model: 'table', x: 5, y: 4, width: 2, height: 1 },
      ],
    })
    expect(nudged(near, rug, { x: 1, y: 0 }, false).furnishings[0]).toMatchObject({ x: 6 })
  })
})

describe('nudging a station', () => {
  const withStation = (furnishings: BuildingJson['furnishings']) =>
    building({
      furnishings,
      templates: [{ kind: 'wires', stations: [{ x: 5, y: 5 }] }],
    } as Partial<BuildingJson>)
  const station = { type: 'station', template: 0, step: 0 } as const

  it('moves by a cell on free ground', () => {
    expect(nudged(withStation([]), station, { x: 1, y: 0 }, false).templates[0]!.stations[0]).toMatchObject({ x: 6, y: 5 })
  })

  it('jumps over blocked cells to the next cell where it can stand', () => {
    const blocked = withStation([{ kind: 'furniture', model: 'table', x: 6, y: 5, width: 2, height: 1 }])
    expect(nudged(blocked, station, { x: 1, y: 0 }, false).templates[0]!.stations[0]).toMatchObject({ x: 8, y: 5 })
  })
})

describe('nudging furniture', () => {
  const chairs = building({
    furnishings: [
      { kind: 'furniture', model: 'chair', x: 5, y: 5 },
      { kind: 'furniture', model: 'table', x: 6, y: 5, width: 2, height: 1 },
    ],
  })
  const chair = { type: 'furnishing', index: 0 } as const

  it('jumps over the furniture in its way', () => {
    expect(nudged(chairs, chair, { x: 1, y: 0 }, false).furnishings[0]).toMatchObject({ x: 8, y: 5 })
  })

  it('moves by half a cell with shift', () => {
    expect(nudged(chairs, chair, { x: 0, y: 1 }, true).furnishings[0]).toMatchObject({ x: 5, y: 5.5 })
  })

  it('moves by a cell on free floor', () => {
    expect(nudged(chairs, chair, { x: 0, y: -1 }, false).furnishings[0]).toMatchObject({ x: 5, y: 4 })
  })
})

describe('nudging a door end', () => {
  const right = { x: 0, y: 1 }

  it('widens the door by a cell, or half a cell with shift', () => {
    expect(nudgedDoorEnd(building(), 0, 'high', right, false).doors[0]).toMatchObject({ from: [10, 3], to: [10, 6] })
    expect(nudgedDoorEnd(building(), 0, 'high', right, true).doors[0]).toMatchObject({ from: [10, 3], to: [10, 5.5] })
  })

  it('narrows it from the other end, down to one cell', () => {
    expect(nudgedDoorEnd(building(), 0, 'low', right, false).doors[0]).toMatchObject({ from: [10, 4], to: [10, 5] })
    const narrow = building({ doors: [{ room: 'hall', from: [10, 3], to: [10, 4] }] })
    expect(nudgedDoorEnd(narrow, 0, 'low', right, false).doors[0]).toMatchObject({ from: [10, 3], to: [10, 4] })
  })

  it('stops where the end meets a point of the side', () => {
    const near = building({
      doors: [
        { room: 'hall', from: [10, 3], to: [10, 5] },
        { room: 'hall', from: [10, 5.5], to: [10, 7] },
      ],
    })
    expect(nudgedDoorEnd(near, 0, 'high', right, false).doors[0]).toMatchObject({ from: [10, 3], to: [10, 5.5] })
  })
})

describe('dropping an item', () => {
  const rug = { kind: 'ornament', model: 'rug-green', x: 3.5, y: 3.5 } as const
  const table = { kind: 'furniture', model: 'dining-table', x: 4, y: 6, width: 2, height: 2 } as const

  it('lines a rug up with the middle of a furnishing within reach, else on the half cell', () => {
    const b = building({ furnishings: [table] })
    expect(ornamentSpot(b, { x: 5.1, y: 6.9 }, 0.2)).toEqual({ x: 5, y: 7 })
    expect(ornamentSpot(b, { x: 6.3, y: 4.3 }, 0.1)).toEqual({ x: 6.5, y: 4.5 })
  })

  it('moves a rug by half cells', () => {
    const b = building({ furnishings: [rug] })
    expect(dropped(b, { type: 'furnishing', index: 0 }, { x: 1.1, y: 0 }, [{ x: 1, y: 0 }], 0.1).furnishings[0]).toMatchObject({
      x: 4.5,
      y: 3.5,
    })
  })

  it('drops a piece of furniture on the first cell where it fits', () => {
    const chair = { kind: 'furniture', model: 'chair', x: 3, y: 3 } as const
    const taken = { kind: 'furniture', model: 'chair', x: 4, y: 3 } as const
    const b = building({ furnishings: [chair, taken] })
    const offsets = [
      { x: 1, y: 0 },
      { x: 2, y: 0 },
    ]
    expect(dropped(b, { type: 'furnishing', index: 0 }, { x: 1, y: 0 }, offsets, 0.4).furnishings[0]).toMatchObject({ x: 5, y: 3 })
  })

  it('drops a piece of furniture on the first cell when none fits', () => {
    const chair = { kind: 'furniture', model: 'chair', x: 3, y: 3 } as const
    const taken = { kind: 'furniture', model: 'chair', x: 4, y: 3 } as const
    const b = building({ furnishings: [chair, taken] })
    expect(dropped(b, { type: 'furnishing', index: 0 }, { x: 1, y: 0 }, [{ x: 1, y: 0 }], 0.4).furnishings[0]).toMatchObject({ x: 4, y: 3 })
  })
})
