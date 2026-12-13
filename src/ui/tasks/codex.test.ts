import { describe, expect, it } from 'vitest'
import { around, cycle, matches, randomPuzzle, SYMBOL_COUNT, WHEEL_COUNT } from './codex'

describe('codex', () => {
  it('cycles one wheel to its next symbol', () => {
    expect(cycle([0, 3, 5, 7], 1)).toEqual([0, 4, 5, 7])
  })

  it('wraps around after the last symbol', () => {
    expect(cycle([0, 0, 0, 7], 3)).toEqual([0, 0, 0, 0])
    let code = [2, 2, 2, 2]
    for (let i = 0; i < SYMBOL_COUNT; i++) code = cycle(code, 0)
    expect(code).toEqual([2, 2, 2, 2])
  })

  it('gives the symbols before and after, wrapping around', () => {
    expect(around(3)).toEqual({ before: 2, after: 4 })
    expect(around(0)).toEqual({ before: SYMBOL_COUNT - 1, after: 1 })
    expect(around(SYMBOL_COUNT - 1)).toEqual({ before: SYMBOL_COUNT - 2, after: 0 })
  })

  it('matches only when every wheel agrees', () => {
    expect(matches([1, 2, 3, 4], [1, 2, 3, 4])).toBe(true)
    expect(matches([1, 2, 3, 4], [1, 2, 3, 5])).toBe(false)
  })

  it('starts every wheel away from the target', () => {
    for (let i = 0; i < 50; i++) {
      const { target, start } = randomPuzzle()
      expect(start).toHaveLength(WHEEL_COUNT)
      start.forEach((symbol, index) => {
        expect(symbol).not.toBe(target[index])
        expect(symbol).toBeGreaterThanOrEqual(0)
        expect(symbol).toBeLessThan(SYMBOL_COUNT)
      })
    }
  })
})
