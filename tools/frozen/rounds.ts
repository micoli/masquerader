import { createHash } from 'node:crypto'
import { BOT_DIFFICULTIES } from '../../src/shared/core/settings'
import { type GameSetup, simulate } from '../../src/shared/sim/simulate'

// One building of each universe, the default one first.
const BUILDINGS = [undefined, 'station', 'sunken-crypt']

// Odd seeds play 6 bots with 1 impostor, even seeds 8 bots with 2.
export const SETUPS: GameSetup[] = BOT_DIFFICULTIES.flatMap((difficulty) =>
  BUILDINGS.flatMap((building) =>
    [1, 2, 3, 4].map((seed) => ({
      difficulty,
      seed: seed + 100,
      bots: seed % 2 ? 6 : 8,
      impostors: seed % 2 ? 1 : 2,
      specials: seed > 2,
      ...(building ? { building } : {}),
    })),
  ),
)

export const nameOf = ({ difficulty, seed, building, specials }: GameSetup): string =>
  [difficulty, building ?? 'manor', specials ? 'specials' : 'plain', seed].join(' ')

// A readable outcome, and a digest of everything said, voted and seen in the round.
export const playedAs = (setup: GameSetup): string => {
  const { setup: _, ...record } = simulate(setup)
  const digest = createHash('sha256').update(JSON.stringify(record)).digest('hex').slice(0, 16)
  return `${record.winner ?? 'nobody'} by ${record.cause ?? 'timeout'} at ${Math.round(record.duration)}s after ${record.meetings.length} meetings, ${digest}`
}
