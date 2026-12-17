import { beforeAll, describe, expect, it, vi } from 'vitest'
import { BOT_DIFFICULTIES, type BotDifficulty } from '../core/settings'
import { type Counts, inspect, rate, tally, type Verdict } from './coherence'
import { type GameRecord, type GameSetup, simulate } from './simulate'
import { transcript } from './transcript'

// Whole rounds played between bots: slower than the other tests.
vi.setConfig({ testTimeout: 120_000, hookTimeout: 300_000 })

const GAMES = 30
const SPECIAL_GAMES = 10

// Odd seeds play 6 bots with 1 impostor, even seeds 8 bots with 2.
const setupFor = (difficulty: BotDifficulty, seed: number): GameSetup => ({
  difficulty,
  seed,
  bots: seed % 2 ? 6 : 8,
  impostors: seed % 2 ? 1 : 2,
})

const { SIM_SEED, SIM_DIFFICULTY } = import.meta.env
const REPLAY_SEED = SIM_SEED ?? '1'

describe('replay', () => {
  it(`prints seed ${REPLAY_SEED}`, () => {
    const difficulties = SIM_DIFFICULTY ? [SIM_DIFFICULTY as BotDifficulty] : BOT_DIFFICULTIES
    difficulties.forEach((difficulty) => {
      const game = simulate(setupFor(difficulty, Number(REPLAY_SEED)))
      console.log(`${transcript(game)}\n${inspect(game).violations.join('\n')}`)
    })
  })
})

interface Played {
  games: GameRecord[]
  verdicts: Verdict[]
  counts: Counts
}

const played = new Map<BotDifficulty, Played>()

const play = (difficulty: BotDifficulty): Played => {
  const known = played.get(difficulty)
  if (known) return known
  const games = Array.from({ length: GAMES }, (_, i) => simulate(setupFor(difficulty, i + 1)))
  const verdicts = games.map(inspect)
  const result = { games, verdicts, counts: tally(verdicts) }
  console.log(difficulty, result.counts)
  played.set(difficulty, result)
  return result
}

// Below this many contradictions, a rate says more about chance than about the bots.
const MIN_CONTRADICTIONS = 10

describe.skipIf(SIM_SEED).each(BOT_DIFFICULTIES)('%s bots', (difficulty) => {
  let games: GameRecord[] = []
  let verdicts: Verdict[] = []
  let counts: Counts = {}

  beforeAll(() => {
    ;({ games, verdicts, counts } = play(difficulty))
  })

  it('never break a rule of conduct', () => {
    const faulty = games.flatMap((game, i) =>
      verdicts[i]!.violations.length ? [`${transcript(game)}\n${verdicts[i]!.violations.join('\n')}`] : [],
    )
    expect(faulty.join('\n\n')).toBe('')
  })

  it('seldom name a companion who was elsewhere', () => {
    expect(rate(counts, 'crewFalseCompanions', 'crewCompanions')).toBeLessThanOrEqual(0.15)
  })

  it.runIf(difficulty !== 'easy')('make impostors lie at times', () => {
    expect(counts.impostorFalseAlibis ?? 0).toBeGreaterThan(0)
  })

  it.runIf(difficulty === 'hard')('vote against impostors more than against crewmates', () => {
    expect(counts.crewVotesForImpostor ?? 0).toBeGreaterThan(counts.crewVotesForCrewmate ?? 0)
  })
})

describe.skipIf(SIM_SEED)('bots of every difficulty', () => {
  it('seldom contradict an honest crewmate', () => {
    const counts = tally(BOT_DIFFICULTIES.flatMap((difficulty) => play(difficulty).verdicts))
    if ((counts.crewContradictions ?? 0) < MIN_CONTRADICTIONS) return
    expect(rate(counts, 'crewFalseContradictions', 'crewContradictions')).toBeLessThanOrEqual(0.25)
  })
})

describe.skipIf(SIM_SEED).each(BOT_DIFFICULTIES)('%s bots with every special role', (difficulty) => {
  it('always finish the round and keep the rules of conduct', () => {
    const games = Array.from({ length: SPECIAL_GAMES }, (_, i) => simulate({ ...setupFor(difficulty, i + 1), specials: true }))
    expect(games.filter((game) => !game.winner).map((game) => game.setup.seed)).toEqual([])
    const faulty = games.flatMap((game) => inspect(game).violations)
    expect(faulty).toEqual([])
  })
})
