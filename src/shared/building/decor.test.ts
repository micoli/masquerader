import { afterAll, describe, expect, it } from 'vitest'
import { useBuilding } from './building'
import { checkBuilding } from './buildingCheck'
import type { BuildingJson } from './buildingSchema'
import { isBlocked } from './decor'

const sources = import.meta.glob<BuildingJson>('./buildings/*.json', { eager: true, import: 'default' })

afterAll(() => useBuilding('manor'))

describe.each(Object.values(sources))('building $id', (json) => {
  it('is playable', () => {
    expect(checkBuilding(json)).toEqual([])
  })
})

describe('manor dining room', () => {
  it('leaves two free rows between the dining table and the fireplace', () => {
    useBuilding('manor')
    const lane = [19, 20, 21, 22, 23, 24].flatMap((x) => [
      { x, y: 23 },
      { x, y: 24 },
    ])
    expect(lane.filter(({ x, y }) => isBlocked(x, y))).toEqual([])
  })
})
