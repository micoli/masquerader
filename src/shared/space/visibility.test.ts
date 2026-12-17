import { describe, expect, it } from 'vitest'
import { compile, fromJson, isWall } from '../building/building'
import { FIXTURE } from '../building/building.fixture'
import type { BuildingJson, ShapeJson } from '../building/buildingSchema'
import { canSee } from './visibility'

const square = (x: number): ShapeJson => ({
  points: [
    [x, 1.5],
    [x + 5, 1.5],
    [x + 5, 6.5],
    [x, 6.5],
  ],
})

const building = compile(
  fromJson({
    ...(FIXTURE as unknown as BuildingJson),
    width: 14,
    height: 8,
    spawnRoom: 'west',
    rooms: { west: square(1.5), east: square(7.5) },
    corridors: [],
    doors: [],
    templates: [],
    passages: [],
    sabotage: { lights: [], boiler: [], communications: [] },
    furnishings: [],
  }),
)

describe('canSee', () => {
  it('is stopped by polygon walls even when every cell between has floor', () => {
    expect([6, 7].some((x) => isWall(building, x, 3))).toBe(false)
    expect(canSee(building, { x: 4, y: 3.5 }, { x: 10, y: 3.5 }, 20)).toBe(false)
  })

  it('sees across the floor of one room', () => {
    expect(canSee(building, { x: 2.5, y: 3.5 }, { x: 5.5, y: 3.5 }, 20)).toBe(true)
  })
})
