import { describe, expect, it } from 'vitest'
import { isSorted, randomShelf, swap } from './books'

describe('books', () => {
  it('swaps two books and leaves the others', () => {
    expect(swap([3, 1, 2, 4], 0, 2)).toEqual([2, 1, 3, 4])
  })

  it('knows a sorted shelf', () => {
    expect(isSorted([1, 2, 3])).toBe(true)
    expect(isSorted([1, 3, 2])).toBe(false)
  })

  it('never starts sorted and keeps every height once', () => {
    for (let i = 0; i < 200; i++) {
      const shelf = randomShelf()
      expect(isSorted(shelf)).toBe(false)
      expect([...shelf].sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6])
    }
  })
})
