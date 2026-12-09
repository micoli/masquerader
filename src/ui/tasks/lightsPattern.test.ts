import { describe, expect, it } from 'vitest'
import { drawLightsPuzzle, sameLights } from './lightsPattern'

const sequence = (...values: number[]) => {
  let index = 0
  return () => values[index++ % values.length]
}

describe('drawLightsPuzzle', () => {
  it('never asks for every bulb off', () => {
    const { pattern } = drawLightsPuzzle(3, sequence(0.9, 0.9, 0.9, 0.9, 0.1, 0.9, 0.1, 0.1, 0.1))
    expect(pattern).toEqual([false, true, false])
  })

  it('never starts with the panel already matching the pattern', () => {
    const { pattern, panel } = drawLightsPuzzle(2, sequence(0.1, 0.9, 0.1, 0.9, 0.9, 0.9))
    expect(pattern).toEqual([true, false])
    expect(panel).toEqual([false, false])
  })
})

describe('sameLights', () => {
  it('compares bulb by bulb', () => {
    expect(sameLights([true, false], [true, false])).toBe(true)
    expect(sameLights([true, false], [true, true])).toBe(false)
  })
})
