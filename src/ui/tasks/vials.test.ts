import { describe, expect, it } from 'vitest'
import { CAPACITY, COLOR_COUNT, isSolved, pour, randomPuzzle, solvable, VIAL_COUNT } from './vials'

describe('vials', () => {
  it('pours onto an empty vial', () => {
    expect(pour([[0, 1], []], 0, 1)).toEqual([[0], [1]])
  })

  it('pours onto the same colour, moving the whole run that fits', () => {
    expect(pour([[1, 0, 0], [0]], 0, 1)).toEqual([[1], [0, 0, 0]])
    expect(
      pour(
        [
          [0, 0],
          [1, 0],
        ],
        0,
        1,
      ),
    ).toEqual([[0], [1, 0, 0]])
  })

  it('refuses a different colour, a full vial, an empty source and itself', () => {
    expect(pour([[0], [1]], 0, 1)).toBeUndefined()
    expect(pour([[0], [0, 0, 0]], 0, 1)).toBeUndefined()
    expect(pour([[], [1]], 0, 1)).toBeUndefined()
    expect(pour([[0], []], 0, 0)).toBeUndefined()
  })

  it('is solved when every vial is empty or full of one colour', () => {
    expect(isSolved([[0, 0, 0], [1, 1, 1], []])).toBe(true)
    expect(isSolved([[0, 0], [1, 1, 1], [0]])).toBe(false)
    expect(isSolved([[0, 1, 0], [1, 0, 1], []])).toBe(false)
  })

  it('draws winnable puzzles that are not solved yet', () => {
    for (let i = 0; i < 20; i++) {
      const vials = randomPuzzle()
      expect(vials).toHaveLength(VIAL_COUNT)
      expect(vials.flat()).toHaveLength(COLOR_COUNT * CAPACITY)
      expect(isSolved(vials)).toBe(false)
      expect(solvable(vials)).toBe(true)
    }
  })

  it('spots a dead end', () => {
    expect(solvable([[0, 1, 0], [1, 0, 1], [], [2, 2, 2], [3, 3, 3]])).toBe(true)
    expect(
      solvable([
        [0, 1, 0],
        [1, 0, 1],
        [2, 2, 2],
        [3, 3, 3],
        [4, 4, 4],
      ]),
    ).toBe(false)
  })
})
