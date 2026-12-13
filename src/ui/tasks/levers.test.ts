import { describe, expect, it } from 'vitest'
import { FIBONACCI, LEVERS_NEEDED, leverCounts, randomTarget, toggle, total } from './levers'

describe('levers', () => {
  it('uses the Fibonacci sequence', () => {
    FIBONACCI.slice(2).forEach((value, index) => expect(value).toBe(FIBONACCI[index]! + FIBONACCI[index + 1]!))
  })

  it('adds up the pulled levers', () => {
    expect(total(FIBONACCI.map(() => false))).toBe(0)
    expect(total([true, false, true, false, true, false, false])).toBe(1 + 3 + 8)
    expect(total(FIBONACCI.map(() => true))).toBe(53)
  })

  it('toggles one lever only', () => {
    expect(toggle([false, true, false], 0)).toEqual([true, true, false])
    expect(toggle([false, true, false], 1)).toEqual([false, false, false])
  })

  it('counts the levers of every way to make an amount', () => {
    expect(leverCounts(8)).toEqual(expect.arrayContaining([1, 2]))
    expect(leverCounts(12)).toEqual([3])
    expect(leverCounts(54)).toEqual([])
  })

  it('draws an amount that needs exactly three levers at best', () => {
    for (let i = 0; i < 200; i++) {
      const target = randomTarget()
      expect(FIBONACCI).not.toContain(target)
      expect(leverCounts(target).length).toBeGreaterThan(0)
      expect(Math.min(...leverCounts(target))).toBe(LEVERS_NEEDED)
    }
  })
})
