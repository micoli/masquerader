import { describe, expect, it } from 'vitest'
import { applySwap, CUPS, randomSwap, SWAPS, swapDuration, swapPath } from './cups'

describe('cups', () => {
  it('always swaps two different cloches', () => {
    for (const first of [0, 0.4, 0.99]) {
      for (const second of [0, 0.99]) {
        const draws = [first, second]
        const { front, back } = randomSwap(0, () => draws.shift()!)
        expect(front).not.toBe(back)
        expect(Math.max(front, back)).toBeLessThan(CUPS)
      }
    }
  })

  it('trades the places of the two cloches only', () => {
    expect(applySwap([2, 0, 1], { index: 0, front: 0, back: 2 })).toEqual([1, 0, 2])
  })

  it('goes a little faster each time', () => {
    const durations = Array.from({ length: SWAPS }, (_, index) => swapDuration(index))
    expect(durations).toEqual([...durations].sort((a, b) => b - a))
  })

  it('leaves from the previous place and ends at rest', () => {
    const path = swapPath(-120, 'front')
    expect(path.at(0)?.transform).toBe('translate(-120.00px, 0.000rem) scale(1.000)')
    expect(path.at(-1)?.transform).toBe('translate(0.00px, 0.000rem) scale(1.000)')
  })

  it('passes one cloche in front of the other', () => {
    expect(swapPath(100, 'front')[6]?.transform).toBe('translate(50.00px, 0.700rem) scale(1.120)')
    expect(swapPath(100, 'back')[6]?.transform).toBe('translate(50.00px, -0.700rem) scale(0.880)')
  })
})
