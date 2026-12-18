import { describe, expect, it } from 'vitest'
import { UNIVERSES } from '../shared/building/buildingSchema'
import { lightingOf } from './universeLighting'

describe('lightingOf', () => {
  it('keeps the lighting the game always had for the historical universe', () => {
    expect(lightingOf('historical')).toEqual({
      background: 0x0d0b14,
      ambient: { color: 0xffffff, intensity: 0.9 },
      sun: { color: 0xfff1d6, intensity: 1.6 },
      fog: null,
    })
  })

  it('gives every universe its own look', () => {
    const looks = UNIVERSES.map((universe) => JSON.stringify(lightingOf(universe)))
    expect(new Set(looks).size).toBe(UNIVERSES.length)
  })

  it('fogs only the horror universe', () => {
    expect(UNIVERSES.filter((universe) => lightingOf(universe).fog)).toEqual(['horror'])
  })
})
