import { describe, expect, it } from 'vitest'
import { GRID, MAX_COMMANDS, type Puzzle, randomPuzzle, run, shortest, step } from './robot'

const puzzle: Puzzle = { start: { x: 0, y: 3, dir: 0 }, goal: { x: 2, y: 1 }, walls: [{ x: 1, y: 2 }] }

describe('robot', () => {
  it('moves forward in the facing direction', () => {
    expect(step({ x: 2, y: 2, dir: 0 }, 'forward', [])).toEqual({ x: 2, y: 1, dir: 0 })
    expect(step({ x: 2, y: 2, dir: 1 }, 'forward', [])).toEqual({ x: 3, y: 2, dir: 1 })
    expect(step({ x: 2, y: 2, dir: 2 }, 'forward', [])).toEqual({ x: 2, y: 3, dir: 2 })
    expect(step({ x: 2, y: 2, dir: 3 }, 'forward', [])).toEqual({ x: 1, y: 2, dir: 3 })
  })

  it('turns on the spot, left and right', () => {
    expect(step({ x: 1, y: 1, dir: 0 }, 'right', [])).toEqual({ x: 1, y: 1, dir: 1 })
    expect(step({ x: 1, y: 1, dir: 0 }, 'left', [])).toEqual({ x: 1, y: 1, dir: 3 })
  })

  it('crashes into walls and the edge', () => {
    expect(step({ x: 0, y: 0, dir: 0 }, 'forward', [])).toBeUndefined()
    expect(step({ x: 0, y: 3, dir: 1 }, 'forward', [{ x: 1, y: 3 }])).toBeUndefined()
  })

  it('runs a program and tells whether it reached the goal', () => {
    const winning = run(puzzle, ['forward', 'forward', 'right', 'forward', 'forward', 'left'])
    expect(winning.crashed).toBe(false)
    expect(winning.poses.at(-1)).toMatchObject({ x: 2, y: 1 })
    expect(winning.reached).toBe(true)
    expect(run(puzzle, ['forward']).reached).toBe(false)
  })

  it('stops a crashing program at the crash', () => {
    const result = run(puzzle, ['right', 'forward', 'forward', 'forward', 'forward', 'forward'])
    expect(result.crashed).toBe(true)
    expect(result.reached).toBe(false)
    expect(result.poses.length).toBeLessThan(6)
  })

  it('finds the shortest route', () => {
    expect(shortest(puzzle)).toBe(5)
    expect(
      shortest({
        ...puzzle,
        walls: [
          { x: 0, y: 2 },
          { x: 1, y: 3 },
        ],
      }),
    ).toBeUndefined()
  })

  it('draws puzzles that fit in the program', () => {
    for (let i = 0; i < 30; i++) {
      const drawn = randomPuzzle()
      const length = shortest(drawn)!
      expect(length).toBeGreaterThanOrEqual(4)
      expect(length).toBeLessThan(MAX_COMMANDS)
      expect(drawn.walls).toHaveLength(4)
      ;[drawn.start, drawn.goal, ...drawn.walls].forEach(({ x, y }) => {
        expect(x).toBeLessThan(GRID)
        expect(y).toBeLessThan(GRID)
      })
    }
  })
})
