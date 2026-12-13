import { describe, expect, it } from 'vitest'
import { GRID, MIRRORS, randomPuzzle, reaches, reflect, trace } from './laser'

describe('laser', () => {
  it('reflects on both mirror slopes', () => {
    expect(reflect('E', true)).toBe('N')
    expect(reflect('E', false)).toBe('S')
    expect(reflect('N', true)).toBe('E')
    expect(reflect('W', false)).toBe('N')
  })

  it('crosses an empty row', () => {
    expect(trace({ row: 1, mirrors: [] }, [])).toEqual([
      { x: -1, y: 1 },
      { x: GRID, y: 1 },
    ])
  })

  it('always has four mirrors and a solution that reaches the receiver', () => {
    for (let i = 0; i < 300; i++) {
      const { puzzle } = randomPuzzle()
      expect(puzzle.mirrors).toHaveLength(MIRRORS)
      expect(new Set(puzzle.mirrors.map(({ x, y }) => `${x},${y}`)).size).toBe(MIRRORS)
      expect(reaches(puzzle, puzzle.solution)).toBe(true)
    }
  })

  it('bends on every mirror in the solution', () => {
    const { puzzle } = randomPuzzle()
    expect(trace(puzzle, puzzle.solution)).toHaveLength(MIRRORS + 2)
  })

  it('never starts solved', () => {
    for (let i = 0; i < 300; i++) {
      const { puzzle, start } = randomPuzzle()
      expect(reaches(puzzle, start)).toBe(false)
    }
  })
})
