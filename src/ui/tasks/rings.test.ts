import { describe, expect, it } from 'vitest'
import { buttonOrder, MARKS, matches, RING_COUNT, randomPuzzle, rotate, SLOTS } from './rings'

describe('rings', () => {
  it('moves each mark to the next slot clockwise', () => {
    expect(rotate([true, false, false, true, false, false], 1)).toEqual([false, true, false, false, true, false])
    expect(rotate([false, false, false, false, false, true], 1)).toEqual([true, false, false, false, false, false])
  })

  it('comes back after a full turn and keeps the marks', () => {
    const ring = [true, true, false, true, false, false]
    expect(rotate(ring, SLOTS)).toEqual(ring)
    expect(rotate(ring, 2).filter(Boolean)).toHaveLength(MARKS)
  })

  it('draws three rings that differ from the target on every one', () => {
    for (let i = 0; i < 200; i++) {
      const { rings, target, start } = randomPuzzle()
      expect(rings).toHaveLength(RING_COUNT)
      rings.forEach((ring) => expect(ring.filter(Boolean)).toHaveLength(MARKS))
      expect(matches(rings, start, target)).toBe(false)
      expect(matches(rings, target, target)).toBe(true)
      rings.forEach((_, index) =>
        expect(
          matches(
            rings,
            start.map((s, j) => (j === index ? target[j]! : s)),
            target,
          ),
        ).toBe(false),
      )
    }
  })

  it('orders the buttons differently from the rings', () => {
    for (const roll of [0, 0.49, 0.5, 0.99]) {
      const order = buttonOrder(() => roll)
      expect([...order].sort()).toEqual([0, 1, 2])
      order.forEach((ring, rank) => expect(ring).not.toBe(rank))
    }
  })

  it('needs every ring to be turned right', () => {
    const { rings, target, start } = randomPuzzle()
    const turns = [...start]
    for (let index = 0; index < RING_COUNT; index++) {
      while (turns[index] !== target[index]) turns[index] = (turns[index]! + 1) % SLOTS
    }
    expect(matches(rings, turns, target)).toBe(true)
  })
})
