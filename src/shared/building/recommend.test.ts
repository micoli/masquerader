import { describe, expect, it } from 'vitest'
import { recommendedBuildings } from './recommend'

const buildings = { small: { players: { min: 4, max: 6 } }, large: { players: { min: 7, max: 10 } }, any: {} }

describe('recommendedBuildings', () => {
  it('keeps the buildings whose range holds the head count, and those without a range', () => {
    expect([...recommendedBuildings(buildings, 5)].sort()).toEqual(['any', 'small'])
    expect([...recommendedBuildings(buildings, 8)].sort()).toEqual(['any', 'large'])
  })

  it('includes both bounds', () => {
    expect(recommendedBuildings(buildings, 6).has('small')).toBe(true)
    expect(recommendedBuildings(buildings, 7).has('large')).toBe(true)
  })

  it('recommends nothing when everything fits, or nothing does', () => {
    expect(recommendedBuildings({ a: {}, b: {} }, 5).size).toBe(0)
    expect(recommendedBuildings({ a: { players: { min: 4, max: 5 } } }, 9).size).toBe(0)
  })
})
