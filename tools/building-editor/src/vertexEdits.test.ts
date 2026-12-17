import { describe, expect, it } from 'vitest'
import type { BuildingJson } from '../../../src/shared/building/buildingSchema'
import { pointsOfShape } from './edits'
import { nudgedHandle, nudgedVertex } from './vertexEdits'

const building = {
  rooms: {
    hall: {
      points: [
        [2, 2],
        [10.3, 2],
        [10.3, 8],
        [2, 8],
      ],
    },
  },
  corridors: [],
  doors: [],
  templates: [],
  passages: [],
  sabotage: { lights: [], boiler: [], communications: [] },
  furnishings: [],
} as unknown as BuildingJson
const hall = { type: 'room', name: 'hall' } as const

const vertexOf = (b: BuildingJson, index: number) => pointsOfShape(b.rooms.hall!)[index]

describe('nudging a vertex', () => {
  it('moves by a cell, or half a cell with shift', () => {
    expect(vertexOf(nudgedVertex(building, hall, 0, { x: 0, y: 1 }, false), 0)).toEqual([2, 3])
    expect(vertexOf(nudgedVertex(building, hall, 0, { x: 0, y: 1 }, true), 0)).toEqual([2, 2.5])
  })

  it('first lands on the grid when off it', () => {
    expect(vertexOf(nudgedVertex(building, hall, 1, { x: 1, y: 0 }, false), 1)).toEqual([11, 2])
    expect(vertexOf(nudgedVertex(building, hall, 1, { x: -1, y: 0 }, false), 1)).toEqual([10, 2])
  })

  it('stops on the coordinate of an existing point it lines up with', () => {
    expect(vertexOf(nudgedVertex(building, hall, 0, { x: 1, y: 0 }, false), 0)).toEqual([3, 2])
    const stop = nudgedVertex(building, hall, 3, { x: 1, y: 0 }, false)
    expect(vertexOf(stop, 3)).toEqual([3, 8])
    expect(vertexOf(nudgedVertex(stop, hall, 3, { x: 1, y: 0 }, true), 3)).toEqual([3.5, 8])
  })

  it('lines up with the vertex next to it', () => {
    const moved = nudgedVertex(building, hall, 0, { x: 0, y: 1 }, false)
    expect(vertexOf(nudgedVertex(moved, hall, 0, { x: 1, y: 0 }, false), 0)?.[1]).toBe(3)
  })
})

describe('nudging a rectangle handle', () => {
  const rooms = {
    rooms: { hall: { x: 2, y: 2, width: 8.3, height: 6 }, annex: { x: 14, y: 3.5, width: 4, height: 4 } },
    corridors: [],
    doors: [],
    templates: [],
    passages: [],
    sabotage: { lights: [], boiler: [], communications: [] },
    furnishings: [],
  } as unknown as BuildingJson
  const hall = { type: 'room', name: 'hall' } as const
  const east = { west: false, east: true, north: false, south: false }
  const south = { west: false, east: false, north: false, south: true }
  const corner = { west: true, east: false, north: true, south: false }

  it('moves a side by a cell, or half a cell with shift', () => {
    expect(nudgedHandle(rooms, hall, south, { x: 0, y: 1 }, false).rooms.hall).toMatchObject({ y: 2, height: 7 })
    expect(nudgedHandle(rooms, hall, south, { x: 0, y: 1 }, true).rooms.hall).toMatchObject({ y: 2, height: 6.5 })
  })

  it('first lands on the grid when off it, and stops on an existing coordinate', () => {
    expect(nudgedHandle(rooms, hall, east, { x: 1, y: 0 }, false).rooms.hall).toMatchObject({ x: 2, width: 9 })
    expect(nudgedHandle(rooms, hall, south, { x: 0, y: -1 }, false).rooms.hall).toMatchObject({ height: 5.5 })
  })

  it('keeps the other side of a corner still', () => {
    const southEast = { west: false, east: true, north: false, south: true }
    expect(nudgedHandle(rooms, hall, southEast, { x: 1, y: 0 }, false).rooms.hall).toMatchObject({ x: 2, y: 2, width: 9, height: 6 })
    expect(nudgedHandle(rooms, hall, southEast, { x: 0, y: 1 }, false).rooms.hall).toMatchObject({ width: 8.3, height: 7 })
  })

  it('moves both sides of a corner, and ignores an arrow across the handle', () => {
    expect(nudgedHandle(rooms, hall, corner, { x: 1, y: 0 }, false).rooms.hall).toMatchObject({ x: 3, y: 2 })
    expect(nudgedHandle(rooms, hall, south, { x: 1, y: 0 }, false)).toBe(rooms)
  })
})
