import { describe, expect, it } from 'vitest'
import { compile, fromJson } from '../building/building'
import type { BuildingJson } from '../building/buildingSchema'
import blank from '../building/buildings/manor.json'
import { collides } from './movement'
import { findPath } from './path'

const building = compile(
  fromJson({
    ...(blank as unknown as BuildingJson),
    screens: [],
    spawnRoom: 'hall',
    rooms: {
      hall: {
        points: [
          [2, 2],
          [8, 2],
          [8, 5.2],
          [5.2, 8],
          [2, 8],
        ],
      },
    },
    corridors: [],
    templates: [],
    passages: [],
    sabotage: { lights: [], boiler: [], communications: [] },
    furnishings: [],
  }),
)

describe('findPath', () => {
  it('leaves a cell whose centre touches an oblique wall', () => {
    const from = { x: 6, y: 6 }
    expect(collides(building, from.x, from.y)).toBe(false)
    expect(collides(building, 6.5, 6.5)).toBe(true)
    const path = findPath(building, from, building.spawn)
    expect(path.length).toBeGreaterThan(0)
    expect(collides(building, path[0]!.x, path[0]!.y)).toBe(false)
  })

  it('goes through a two-cell passage between thick walls', () => {
    const rect = (x: number, y: number, width: number, height: number) => ({
      points: [
        [x, y],
        [x + width, y],
        [x + width, y + height],
        [x, y + height],
      ] as [number, number][],
    })
    const narrow = compile(
      fromJson({
        ...(blank as unknown as BuildingJson),
        screens: [],
        spawnRoom: 'north',
        rooms: { north: rect(2, 2, 6, 4), south: rect(2, 9, 6, 4) },
        corridors: [rect(4, 6, 2, 3)],
        doors: [],
        templates: [],
        passages: [],
        sabotage: { lights: [], boiler: [], communications: [] },
        furnishings: [],
      }),
    )
    expect(findPath(narrow, { x: 5, y: 11 }, narrow.spawn).length).toBeGreaterThan(0)
  })
})
