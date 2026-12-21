import { describe, expect, it } from 'vitest'
import { collides } from '../space/movement'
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

describe.each(Object.values(BUILDINGS))('dining table of $id', (building) => {
  const cellsOfModel = (model: string) => building.props.filter((prop) => prop.model === model).flatMap(({ cells }) => cells)

  it('leaves two free cells before any fireplace', () => {
    const fireplace = cellsOfModel('fireplace')
    const gaps = cellsOfModel('dining-table').flatMap((table) =>
      fireplace.map(({ x, y }) => Math.max(Math.abs(x - table.x), Math.abs(y - table.y)) - 1),
    )
    expect(gaps.filter((gap) => gap < 2)).toEqual([])
  })
})

describe('freeNear', () => {
  it.each(Object.values(BUILDINGS))('finds a free spot next to a blocked one in $id', (building) => {
    const [cell] = [...building.solidIndex.keys()]
    const blocked = { x: (cell % building.width) + 0.5, y: Math.floor(cell / building.width) + 0.5 }
    const spot = freeNear(building, blocked)
    expect(isBlocked(building, spot.x, spot.y)).toBe(false)
    expect(collides(building, spot.x, spot.y)).toBe(false)
    expect(Math.hypot(spot.x - blocked.x, spot.y - blocked.y)).toBeLessThanOrEqual(3)
  })

  it('keeps a free point as it is', () => {
    const point = { x: DEFAULT_BUILDING.spawn.x, y: DEFAULT_BUILDING.spawn.y }
    expect(freeNear(DEFAULT_BUILDING, point)).toEqual(point)
  })
})
