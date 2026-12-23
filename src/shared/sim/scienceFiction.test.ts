import { describe, expect, it, vi } from 'vitest'
import { BUILDINGS } from '../building/building'
import { DREADS } from '../core/settings'
import { inspect } from './coherence'
import { simulate } from './simulate'

// Whole rounds played between bots: slower than the other tests.
vi.setConfig({ testTimeout: 120_000 })

const stations = Object.values(BUILDINGS).filter((building) => building.universe === 'science-fiction')
const rounds = stations.flatMap(({ id }) => DREADS.map((dread) => ({ id, dread })))

describe.each(rounds)('a round in the $id at $dread dread', ({ id, dread }) => {
  it('ends, or runs out of time, with no stuck state or broken rule', () => {
    const games = [1, 2, 3, 4].map((seed) =>
      simulate({ difficulty: 'normal', seed, bots: seed % 2 ? 6 : 8, impostors: seed % 2 ? 1 : 2, building: id, dread }),
    )
    games.forEach((game) => {
      expect(inspect(game).violations).toEqual([])
      expect(game.duration).toBeGreaterThan(30)
    })
    console.log(id, dread, games.map(({ cause, duration }) => `${cause ?? 'timeout'}@${Math.round(duration)}s`).join(' '))
  })
})
