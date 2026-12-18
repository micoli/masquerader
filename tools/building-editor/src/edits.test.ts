import { describe, expect, it } from 'vitest'
import type { BuildingJson, DoorJson } from '../../../src/shared/building/buildingSchema'
import {
  allPolygons,
  doorFor,
  edgeAt,
  handleAt,
  move,
  pointsOfShape,
  remove,
  resized,
  spanned,
  vertexAt,
  withEnabled,
  withInsertedVertex,
  withoutVertex,
  withVertex,
} from './edits'

const rect = { x: 4, y: 4, width: 6, height: 4 }

describe('handleAt', () => {
  it('grabs the border cells only', () => {
    expect(handleAt(rect, { x: 6, y: 5 })).toBeNull()
    expect(handleAt(rect, { x: 4, y: 5 })).toMatchObject({ west: true, east: false })
    expect(handleAt(rect, { x: 9, y: 7 })).toMatchObject({ east: true, south: true })
  })

  it('ignores the sides across a one cell thick rectangle', () => {
    const corridor = { x: 2, y: 3, width: 5, height: 1 }
    expect(handleAt(corridor, { x: 4, y: 3 })).toBeNull()
    expect(handleAt(corridor, { x: 6, y: 3 })).toMatchObject({ east: true, north: false, south: false })
  })
})

describe('resized', () => {
  const none = { west: false, east: false, north: false, south: false }

  it('grows and shrinks from the east edge', () => {
    expect(resized(rect, { ...none, east: true }, { x: 13, y: 5 })).toEqual({ x: 4, y: 4, width: 9, height: 4 })
    expect(resized(rect, { ...none, east: true }, { x: 6, y: 5 })).toEqual({ x: 4, y: 4, width: 2, height: 4 })
  })

  it('moves the west edge and keeps the opposite one', () => {
    expect(resized(rect, { ...none, west: true }, { x: 2, y: 5 })).toEqual({ x: 2, y: 4, width: 8, height: 4 })
  })

  it('follows half cells', () => {
    expect(resized(rect, { ...none, east: true }, { x: 12.5, y: 5 })).toEqual({ x: 4, y: 4, width: 8.5, height: 4 })
    expect(resized(rect, { ...none, north: true }, { x: 5, y: 5.5 })).toEqual({ x: 4, y: 5.5, width: 6, height: 2.5 })
  })

  it('keeps one cell when dragged past the opposite edge', () => {
    expect(resized(rect, { ...none, south: true }, { x: 5, y: 0 })).toEqual({ x: 4, y: 4, width: 6, height: 1 })
  })
})

describe('polygons', () => {
  const l = {
    points: [
      [2, 2],
      [8, 2],
      [8, 5],
      [5, 5],
      [5, 8],
      [2, 8],
    ] as [number, number][],
  }

  it('finds a vertex and the middle of a side under a point', () => {
    expect(vertexAt(l, { x: 8.1, y: 4.9 })).toBe(2)
    expect(vertexAt(l, { x: 6, y: 3 })).toBe(-1)
    expect(edgeAt(l, { x: 5, y: 2.2 })).toBe(0)
  })

  it('moves a vertex onto the half-cell grid', () => {
    expect((withVertex(l, 3, { x: 5.2, y: 5.4 }) as typeof l).points[3]).toEqual([5, 5.5])
  })

  it('inserts a vertex after the edge it was dragged from, and removes one', () => {
    const inserted = withInsertedVertex(l, 0, { x: 5, y: 1 }) as typeof l
    expect(inserted.points[1]).toEqual([5, 1])
    expect(inserted.points).toHaveLength(7)
    expect((withoutVertex(inserted, 1) as typeof l).points).toEqual(l.points)
  })

  it('keeps a triangle a triangle', () => {
    const triangle = {
      points: [
        [0, 0],
        [4, 0],
        [0, 4],
      ] as [number, number][],
    }
    expect(withoutVertex(triangle, 0)).toBe(triangle)
  })

  it('turns a rectangle into its four corners', () => {
    expect(pointsOfShape({ x: 1, y: 2, width: 3, height: 4 })).toEqual([
      [1, 2],
      [4, 2],
      [4, 6],
      [1, 6],
    ])
  })
})

describe('doors', () => {
  const building = {
    id: 'test',
    width: 20,
    height: 20,
    spawnRoom: 'hall',
    universe: 'historical',
    wallSkin: 'plaster',
    icon: '',
    rooms: { hall: { x: 2, y: 2, width: 6, height: 5 } },
    corridors: [],
    doors: [],
    templates: [],
    passages: [],
    sabotage: { lights: [], boiler: [], communications: [] },
    furnishings: [],
  } as unknown as BuildingJson

  it('adds a one cell door on the side of the room nearest to the click', () => {
    expect(doorFor(building, { x: 8.3, y: 4.4 })).toEqual({ room: 'hall', from: [8, 4], to: [8, 5] })
    expect(doorFor(building, { x: 4.6, y: 1.8 })).toEqual({ room: 'hall', from: [4, 2], to: [5, 2] })
  })

  it('with a magnet, centres the door on the point and rests it on the half cell', () => {
    expect(doorFor(building, { x: 8.3, y: 4.4 }, { reach: 0.1, points: [] })).toEqual({ room: 'hall', from: [8, 4], to: [8, 5] })
    expect(doorFor(building, { x: 8.3, y: 4.9 }, { reach: 0.1, points: [] })).toEqual({ room: 'hall', from: [8, 4.5], to: [8, 5.5] })
  })

  it('with a magnet, lines the door up with a point lying on its side', () => {
    const door = doorFor(building, { x: 8.3, y: 3.6 }, { reach: 0.3, points: [[8, 3.2]] }) as DoorJson
    expect(door.from[1]).toBeCloseTo(3.2)
    expect(door.to[1]).toBeCloseTo(4.2)
    const ends = doorFor(building, { x: 8.3, y: 3.6 }, { reach: 0.3, points: [[8, 4.2]] }) as DoorJson
    expect(ends.from[1]).toBeCloseTo(3.2)
  })

  it('says why there is none far from every room', () => {
    expect(doorFor(building, { x: 15, y: 15 })).toContain('Click next to')
  })

  it('refuses a second door on the same cells', () => {
    const door = doorFor(building, { x: 8.3, y: 4.4 }) as DoorJson
    expect(doorFor({ ...building, doors: [door] }, { x: 8.3, y: 4.6 })).toBe('Already a door here')
  })

  it('leaves with its room, and moves with it', () => {
    const door = { room: 'hall', from: [8, 4], to: [8, 5] } as DoorJson
    const withDoor = { ...building, doors: [door] }
    expect(remove(withDoor, { type: 'room', name: 'hall' }).doors).toEqual([])
    expect(move(withDoor, { type: 'room', name: 'hall' }, 1, 2).doors[0]).toEqual({ room: 'hall', from: [9, 6], to: [9, 7] })
  })
})

describe('allPolygons', () => {
  const rectangle = { x: 1, y: 1, width: 3, height: 2 }
  const polygon = {
    points: [
      [8, 8],
      [12, 8],
      [12, 11],
    ] as [number, number][],
  }
  const building = (rooms: BuildingJson['rooms'], corridors: BuildingJson['corridors'] = []) =>
    ({ rooms, corridors }) as unknown as BuildingJson

  it('turns every rectangle into a polygon as soon as one shape is a polygon', () => {
    const result = allPolygons(building({ hall: rectangle, annex: polygon }, [{ x: 4, y: 1, width: 2, height: 1 }]))
    expect(result.rooms.hall).toEqual({
      points: [
        [1, 1],
        [4, 1],
        [4, 3],
        [1, 3],
      ],
    })
    expect(result.rooms.annex).toBe(polygon)
    expect(result.corridors[0]).toEqual({
      points: [
        [4, 1],
        [6, 1],
        [6, 2],
        [4, 2],
      ],
    })
  })

  it('leaves a building of rectangles alone, and one that is already all polygons', () => {
    const rectangles = building({ hall: rectangle })
    const polygons = building({ annex: polygon })
    expect(allPolygons(rectangles)).toBe(rectangles)
    expect(allPolygons(polygons)).toBe(polygons)
  })
})

describe('spanned', () => {
  it('draws the rectangle between two points, on half cells', () => {
    expect(spanned({ x: 2, y: 3 }, { x: 6.5, y: 5.1 })).toEqual({ x: 2, y: 3, width: 4.5, height: 2 })
  })

  it('works whichever corner is dragged first', () => {
    expect(spanned({ x: 6, y: 5 }, { x: 2, y: 3 })).toEqual({ x: 2, y: 3, width: 4, height: 2 })
  })

  it('keeps one cell on each side, and its exact points as they are', () => {
    expect(spanned({ x: 2, y: 3 }, { x: 2.5, y: 3 })).toEqual({ x: 2, y: 3, width: 1, height: 1 })
    expect(spanned({ x: 2.4, y: 3, exact: true }, { x: 5, y: 6 })).toEqual({ x: 2.4, y: 3, width: 2.6, height: 3 })
  })
})

describe('moving a room', () => {
  const b = {
    rooms: { hall: { x: 2, y: 2, width: 6, height: 5 }, far: { x: 20, y: 2, width: 4, height: 4 } },
    corridors: [],
    doors: [],
    templates: [
      {
        kind: 'wires',
        stations: [
          { x: 3, y: 3 },
          { x: 21, y: 3 },
        ],
      },
    ],
    passages: [[{ x: 4, y: 4 }]],
    sabotage: { lights: [{ x: 5, y: 5 }], boiler: [], communications: [] },
    furnishings: [{ kind: 'furniture', model: 'chair', x: 4, y: 3 }],
  } as unknown as BuildingJson

  it('carries its stations, vents and sabotage points, and leaves the others', () => {
    const moved = move(b, { type: 'room', name: 'hall' }, 3, 1)
    expect(moved.templates[0]!.stations).toEqual([
      { x: 6, y: 4 },
      { x: 21, y: 3 },
    ])
    expect(moved.passages[0]).toEqual([{ x: 7, y: 5 }])
    expect(moved.sabotage.lights).toEqual([{ x: 8, y: 6 }])
  })

  it('moves what it holds by whole cells when the room moves by half a cell', () => {
    const moved = move(b, { type: 'room', name: 'hall' }, 1.5, 0.5)
    expect(moved.rooms.hall).toEqual({ x: 3.5, y: 2.5, width: 6, height: 5 })
    expect(moved.furnishings[0]).toMatchObject({ x: 6, y: 4 })
  })

  it('does not drift from the room over successive half cell moves', () => {
    const there = [0.5, 0.5, -0.5, 0.5].reduce((current, step) => move(current, { type: 'room', name: 'hall' }, step, 0), b)
    expect(there.rooms.hall).toMatchObject({ x: 3 })
    expect(there.furnishings[0]).toMatchObject({ x: 5 })
  })
})

describe('doorFor between two rooms', () => {
  const twoRooms = (second: unknown) =>
    ({
      id: 'test',
      width: 30,
      height: 20,
      spawnRoom: 'hall',
      universe: 'historical',
      wallSkin: 'plaster',
      icon: '',
      rooms: {
        hall: {
          points: [
            [10, 8],
            [20, 6],
            [20, 14],
            [10, 14],
          ],
        },
        other: second,
      },
      corridors: [],
      doors: [],
      templates: [],
      passages: [],
      sabotage: { lights: [], boiler: [], communications: [] },
      furnishings: [],
    }) as unknown as BuildingJson

  const above = {
    points: [
      [10, 2],
      [20, 2],
      [20, 6],
      [10, 8],
    ],
  }

  it('puts a one cell door on the oblique side two rooms share', () => {
    const door = doorFor(twoRooms(above), { x: 15, y: 7.1 }) as DoorJson
    expect(Math.hypot(door.to[0] - door.from[0], door.to[1] - door.from[1])).toBeGreaterThanOrEqual(1)
    ;[door.from, door.to].forEach(([x, y]) => expect(Math.abs(y - (8 - ((x - 10) * 2) / 10))).toBeLessThan(0.01))
  })

  it('refuses a second door on the same part of an oblique side', () => {
    const first = doorFor(twoRooms(above), { x: 15, y: 7.1 }) as DoorJson
    expect(doorFor({ ...twoRooms(above), doors: [first] }, { x: 15, y: 7.1 })).toBe('Already a door here')
  })

  it('puts a door on a straight side shared by two rooms', () => {
    const side = { x: 20, y: 6, width: 4, height: 8 }
    expect(doorFor(twoRooms(side), { x: 20.1, y: 10.4 })).toMatchObject({ from: [20, 10], to: [20, 11] })
  })
})

describe('withEnabled', () => {
  const building = { id: 'test' } as BuildingJson

  it('records a disabled building and forgets the flag once enabled again', () => {
    const disabled = withEnabled(building, false)
    expect(disabled.enabled).toBe(false)
    expect('enabled' in withEnabled(disabled, true)).toBe(false)
  })
})
