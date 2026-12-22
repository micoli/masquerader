import { describe, expect, it } from 'vitest'
import { neighbour } from './follow'

const player = (id: string, changes = {}) => ({ id, dead: false, waiting: false, ...changes })
const roster = [player('a'), player('b', { dead: true }), player('c'), player('d', { waiting: true }), player('e')]

describe('follow', () => {
  it('goes through the living in both directions and wraps around', () => {
    expect(neighbour(roster, 'a', 1)).toBe('c')
    expect(neighbour(roster, 'c', 1)).toBe('e')
    expect(neighbour(roster, 'e', 1)).toBe('a')
    expect(neighbour(roster, 'a', -1)).toBe('e')
  })

  it('starts at either end, and goes on from a player who just died', () => {
    expect(neighbour(roster, null, 1)).toBe('a')
    expect(neighbour(roster, null, -1)).toBe('e')
    expect(neighbour(roster, 'b', 1)).toBe('c')
    expect(neighbour(roster, 'b', -1)).toBe('a')
  })

  it('finds nobody when nobody lives', () => {
    expect(neighbour([player('a', { dead: true })], null, 1)).toBeNull()
    expect(neighbour([], null, -1)).toBeNull()
  })
})
