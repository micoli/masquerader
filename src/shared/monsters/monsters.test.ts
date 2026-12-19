import { describe, expect, it } from 'vitest'
import { farthestFirst, type MonsterSpawn } from './monsters'

const spawn = (x: number, y: number): MonsterSpawn => ({ kind: 'prowler', x, y })

describe('farthestFirst', () => {
  it('orders the spawn points from the one farthest from every player', () => {
    const spawns = [spawn(1, 0), spawn(10, 0), spawn(5, 0)]
    expect(farthestFirst(spawns, [{ x: 0, y: 0 }]).map(({ x }) => x)).toEqual([10, 5, 1])
  })

  it('measures from the nearest player', () => {
    const spawns = [spawn(10, 0), spawn(5, 0)]
    expect(
      farthestFirst(spawns, [
        { x: 0, y: 0 },
        { x: 10, y: 1 },
      ]).map(({ x }) => x),
    ).toEqual([5, 10])
  })

  it('keeps the order without players', () => {
    const spawns = [spawn(1, 0), spawn(2, 0)]
    expect(farthestFirst(spawns, [])).toEqual(spawns)
  })
})
