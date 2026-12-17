import { describe, expect, it } from 'vitest'
import type { BuildingJson } from '../../../src/shared/building/buildingSchema'
import { allPolygons } from './edits'
import { movedVertex, reshaped, resizedRect } from './follow'

const building = (rooms: BuildingJson['rooms'], extra: Partial<BuildingJson> = {}): BuildingJson =>
  ({
    id: 'test',
    width: 30,
    height: 30,
    spawnRoom: 'hall',
    universe: 'historical',
    wallSkin: 'plaster',
    icon: '',
    rooms,
    corridors: [],
    doors: [],
    templates: [],
    passages: [],
    sabotage: { lights: [], boiler: [], communications: [] },
    furnishings: [],
    ...extra,
  }) as unknown as BuildingJson

const hall = { type: 'room', name: 'hall' } as const

describe('reshaped', () => {
  it('keeps a door on the side it was drawn on when that side moves', () => {
    const b = building({ hall: { x: 2, y: 2, width: 6, height: 5 } }, { doors: [{ room: 'hall', from: [8, 4], to: [8, 5] }] })
    const wider = reshaped(b, hall, { x: 2, y: 2, width: 9, height: 5 })
    expect(wider.doors).toEqual([{ room: 'hall', from: [11, 4], to: [11, 5] }])
  })

  it('leaves the doors of untouched sides alone', () => {
    const b = building({ hall: { x: 2, y: 2, width: 6, height: 5 } }, { doors: [{ room: 'hall', from: [4, 2], to: [5, 2] }] })
    expect(reshaped(b, hall, { x: 2, y: 2, width: 9, height: 5 }).doors).toEqual(b.doors)
  })

  it('slides a door along a side that is dragged oblique', () => {
    const b = building(
      {
        hall: {
          points: [
            [2, 2],
            [8, 2],
            [8, 7],
            [2, 7],
          ],
        },
      },
      { doors: [{ room: 'hall', from: [8, 4], to: [8, 5] }] },
    )
    const [door] = reshaped(b, hall, {
      points: [
        [2, 2],
        [8, 2],
        [10, 7],
        [2, 7],
      ],
    }).doors
    expect(door!.from[0]).toBeGreaterThan(8)
    expect(Math.hypot(door!.to[0] - door!.from[0], door!.to[1] - door!.from[1])).toBeCloseTo(1, 1)
  })

  it('keeps a door on the half of a side that is split by a new vertex', () => {
    const b = building(
      {
        hall: {
          points: [
            [2, 2],
            [10, 2],
            [10, 7],
            [2, 7],
          ],
        },
      },
      { doors: [{ room: 'hall', from: [8, 2], to: [9, 2] }] },
    )
    const [door] = reshaped(
      b,
      hall,
      {
        points: [
          [2, 2],
          [6, 1],
          [10, 2],
          [10, 7],
          [2, 7],
        ],
      },
      { kind: 'inserted', edge: 0 },
    ).doors
    expect(door!.from[1]).toBeLessThan(2)
    expect(door!.from[1]).toBeGreaterThan(1)
  })

  it('merges the doors of the two sides left by a removed vertex', () => {
    const b = building(
      {
        hall: {
          points: [
            [2, 2],
            [6, 2],
            [10, 2],
            [10, 7],
            [2, 7],
          ],
        },
      },
      { doors: [{ room: 'hall', from: [7, 2], to: [8, 2] }] },
    )
    const [door] = reshaped(
      b,
      hall,
      {
        points: [
          [2, 2],
          [10, 2],
          [10, 7],
          [2, 7],
        ],
      },
      { kind: 'removed', index: 1 },
    ).doors
    expect(door).toEqual({ room: 'hall', from: [7, 2], to: [8, 2] })
  })

  it('brings a station that fell outside back into the room', () => {
    const b = building(
      { hall: { x: 2, y: 2, width: 8, height: 6 } },
      { templates: [{ kind: 'wires', stations: [{ x: 8, y: 4, turn: 0 }] }] as BuildingJson['templates'] },
    )
    const [station] = reshaped(b, hall, { x: 2, y: 2, width: 5, height: 6 }).templates[0]!.stations
    expect(station!.x).toBeLessThan(7)
    expect(station!.y).toBeGreaterThanOrEqual(2)
    expect(station!.turn ?? 0).toBe(0)
  })

  it('does not touch a station that still works', () => {
    const b = building(
      { hall: { x: 2, y: 2, width: 8, height: 6 } },
      { templates: [{ kind: 'wires', stations: [{ x: 3, y: 3 }] }] as BuildingJson['templates'] },
    )
    expect(reshaped(b, hall, { x: 2, y: 2, width: 5, height: 6 }).templates).toEqual(b.templates)
  })

  it('moves furniture that sticks out of the room onto the nearest free cell', () => {
    const b = building(
      { hall: { x: 2, y: 2, width: 8, height: 6 } },
      {
        furnishings: [
          { kind: 'furniture', model: 'chair', x: 8, y: 4 },
          { kind: 'furniture', model: 'table', x: 6, y: 4 },
        ],
      },
    )
    const [chair, table] = reshaped(b, hall, { x: 2, y: 2, width: 5, height: 6 }).furnishings
    expect(table).toEqual(b.furnishings[1])
    const [seat, desk] = [chair, table] as { x: number; y: number }[]
    expect(seat!.x).toBeLessThan(7)
    expect(`${seat!.x},${seat!.y}`).not.toBe(`${desk!.x},${desk!.y}`)
  })

  it('keeps a wide piece of furniture whole on the floor', () => {
    const b = building(
      { hall: { x: 2, y: 2, width: 8, height: 6 } },
      { furnishings: [{ kind: 'furniture', model: 'sofa', x: 7, y: 3, width: 3, height: 1 }] },
    )
    const [sofa] = reshaped(b, hall, { x: 2, y: 2, width: 6, height: 6 }).furnishings
    expect((sofa as { x: number }).x + 3).toBeLessThanOrEqual(8)
  })

  it('takes along the vertices of other shapes lying on a moved vertex', () => {
    const b = building(
      {
        hall: {
          points: [
            [2, 2],
            [8, 2],
            [8, 7],
            [2, 7],
          ],
        },
        annex: {
          points: [
            [8, 2],
            [12, 2],
            [12, 7],
            [8, 7],
          ],
        },
      },
      { corridors: [{ x: 8, y: 7, width: 2, height: 3 }] as BuildingJson['corridors'] },
    )
    const moved = movedVertex(b, hall, 2, { x: 9, y: 7 })
    expect((moved.rooms.hall as { points: number[][] }).points[2]).toEqual([9, 7])
    expect((moved.rooms.annex as { points: number[][] }).points[3]).toEqual([9, 7])
    expect((moved.corridors[0] as { points: number[][] }).points).toContainEqual([9, 7])
    expect((moved.rooms.annex as { points: number[][] }).points[0]).toEqual([8, 2])
  })

  it('leaves shapes alone when no vertex lies on the moved one', () => {
    const b = building({
      hall: {
        points: [
          [2, 2],
          [8, 2],
          [8, 7],
          [2, 7],
        ],
      },
      far: { x: 20, y: 20, width: 3, height: 3 },
    })
    expect(movedVertex(b, hall, 2, { x: 9, y: 7 }).rooms.far).toEqual(b.rooms.far)
  })

  it('stretches a corridor with the side of the room it is attached to', () => {
    const b = building(
      { hall: { x: 2, y: 2, width: 8, height: 6 } },
      { corridors: [{ x: 10, y: 3, width: 3, height: 2 }] as BuildingJson['corridors'] },
    )
    const resized = resizedRect(b, hall, { x: 2, y: 2, width: 6, height: 6 })
    expect(resized.corridors[0]).toEqual({ x: 8, y: 3, width: 5, height: 2 })
  })

  it('moves a room that shares the wall, and lets a far side alone', () => {
    const b = building({
      hall: { x: 2, y: 2, width: 8, height: 6 },
      annex: { x: 10, y: 2, width: 4, height: 6 },
      far: { x: 20, y: 2, width: 3, height: 3 },
    })
    const resized = resizedRect(b, hall, { x: 2, y: 2, width: 9, height: 6 })
    expect(resized.rooms.annex).toEqual({ x: 11, y: 2, width: 3, height: 6 })
    expect(resized.rooms.far).toEqual(b.rooms.far)
  })

  it('turns a rectangle into a polygon when only one of its corners follows', () => {
    const b = building({ hall: { x: 2, y: 2, width: 8, height: 6 }, nook: { x: 10, y: 8, width: 2, height: 2 } })
    const resized = resizedRect(b, hall, { x: 2, y: 2, width: 8, height: 7 })
    expect(resized.rooms.nook).toEqual({
      points: [
        [10, 9],
        [12, 8],
        [12, 10],
        [10, 10],
      ],
    })
  })

  it('leaves the neighbours of an unchanged rectangle alone', () => {
    const b = building({ hall: { x: 2, y: 2, width: 8, height: 6 }, annex: { x: 10, y: 2, width: 4, height: 6 } })
    expect(resizedRect(b, hall, b.rooms.hall as never).rooms.annex).toEqual(b.rooms.annex)
  })
})

describe('without welding', () => {
  it('leaves the vertices of other shapes lying on the moved one', () => {
    const b = allPolygons(building({ hall: { x: 2, y: 2, width: 8, height: 6 }, annex: { x: 10, y: 2, width: 4, height: 6 } }))
    const moved = movedVertex(b, hall, 1, { x: 9, y: 1, exact: true }, false)
    expect(moved.rooms.annex).toEqual(b.rooms.annex)
  })
})
