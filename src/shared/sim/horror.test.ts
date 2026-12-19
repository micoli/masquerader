import { describe, expect, it, vi } from 'vitest'
import { BUILDINGS } from '../building/building'
import { DREADS } from '../core/settings'
import { inspect } from './coherence'
import { simulate } from './simulate'

// Whole rounds played between bots: slower than the other tests.
vi.setConfig({ testTimeout: 120_000 })

const temple = Object.values(BUILDINGS).find((building) => building.universe === 'horror')!

describe.each(DREADS)('a round in the temple at %s dread', (dread) => {
  it('ends, or runs out of time, with no stuck state or broken rule', () => {
    const games = [1, 2, 3, 4].map((seed) =>
      simulate({ difficulty: 'normal', seed, bots: seed % 2 ? 6 : 8, impostors: seed % 2 ? 1 : 2, building: temple.id, dread }),
    )
    games.forEach((game) => {
      expect(inspect(game).violations).toEqual([])
      expect(game.duration).toBeGreaterThan(30)
    })
    console.log(dread, games.map(({ cause, duration }) => `${cause ?? 'timeout'}@${Math.round(duration)}s`).join(' '))
  })
})
