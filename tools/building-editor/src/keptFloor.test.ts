import { describe, expect, it } from 'vitest'
import type { BuildingJson } from '../../../src/shared/building/buildingSchema'
import { allPolygons, pointsOfShape } from './edits'
import { keptFloor } from './keptFloor'

const building = {
  rooms: { hall: { x: 2, y: 2, width: 8, height: 6 } },
  corridors: [{ x: 10, y: 4, width: 4, height: 3 }],
  doors: [{ room: 'hall', from: [10, 4], to: [10, 7] }],
  furnishings: [],
} as unknown as BuildingJson

const polygons = allPolygons({ ...building, rooms: { hall: { points: pointsOfShape(building.rooms.hall!) } } })

describe('keptFloor', () => {
  it('grows a rectangle turned into a polygon by the half its walls take', () => {
    expect(keptFloor(building, polygons).rooms.hall).toEqual({
      points: [
        [1.5, 1.5],
        [10.5, 1.5],
        [10.5, 8.5],
        [1.5, 8.5],
      ],
    })
  })

  it('keeps the end of a corridor and the door on the side of the room they are on', () => {
    const kept = keptFloor(building, polygons)

    expect(kept.corridors[0]).toEqual({
      points: [
        [10.5, 3.5],
        [14.5, 3.5],
        [14.5, 7.5],
        [10.5, 7.5],
      ],
    })
    expect(kept.doors[0]).toMatchObject({ from: [10.5, 4], to: [10.5, 7] })
  })

  it('leaves a building already made of polygons as it is', () => {
    expect(keptFloor(polygons, polygons)).toBe(polygons)
  })
})
