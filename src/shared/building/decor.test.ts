import { describe, expect, it } from 'vitest'
import { BUILDINGS, DEFAULT_BUILDING } from './building'
import { checkBuilding } from './buildingCheck'
import type { BuildingJson } from './buildingSchema'
import { freeNear, isBlocked } from './decor'

const sources = import.meta.glob<BuildingJson>('./buildings/*.json', { eager: true, import: 'default' })

describe.each(Object.values(sources))('building $id', (json) => {
  it('is playable', () => {
    expect(checkBuilding(json)).toEqual([])
  })
})

describe('manor dining room', () => {
  it('leaves two free rows between the dining table and the fireplace', () => {
    const lane = [19, 20, 21, 22, 23, 24].flatMap((x) => [
      { x, y: 23 },
      { x, y: 24 },
    ])
    expect(lane.filter(({ x, y }) => isBlocked(DEFAULT_BUILDING, x, y))).toEqual([])
  })
})

describe('freeNear', () => {
  it.each(Object.values(BUILDINGS))('finds a free spot next to a blocked one in $id', (building) => {
    const [cell] = [...building.solid]
    const blocked = { x: (cell % building.width) + 0.5, y: Math.floor(cell / building.width) + 0.5 }
    const spot = freeNear(building, blocked)
    expect(isBlocked(building, spot.x, spot.y)).toBe(false)
    expect(Math.hypot(spot.x - blocked.x, spot.y - blocked.y)).toBeLessThanOrEqual(2)
  })

  it('keeps a free point as it is', () => {
    const point = { x: DEFAULT_BUILDING.spawn.x, y: DEFAULT_BUILDING.spawn.y }
    expect(freeNear(DEFAULT_BUILDING, point)).toEqual(point)
  })
})
