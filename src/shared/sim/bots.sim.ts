import { beforeAll, describe, expect, it } from 'vitest'
import { BOT_DIFFICULTIES, type BotDifficulty } from '../core/settings'
import { inspect, rate, tally, type Counts, type Verdict } from './coherence'
import { simulate, type GameRecord, type GameSetup } from './simulate'
import { transcript } from './transcript'

const GAMES = 30

// Odd seeds play 6 bots with 1 impostor, even seeds 8 bots with 2.
const setupFor = (difficulty: BotDifficulty, seed: number): GameSetup => ({
  difficulty,
  seed,
  bots: seed % 2 ? 6 : 8,
  impostors: seed % 2 ? 1 : 2,
})

const { SIM_SEED, SIM_DIFFICULTY } = import.meta.env

describe.runIf(SIM_SEED)('replay', () => {
  it(`prints seed ${SIM_SEED}`, () => {
    const difficulties = SIM_DIFFICULTY ? [SIM_DIFFICULTY as BotDifficulty] : BOT_DIFFICULTIES
    difficulties.forEach((difficulty) => {
      const game = simulate(setupFor(difficulty, Number(SIM_SEED)))
      console.log(`${transcript(game)}\n${inspect(game).violations.join('\n')}`)
    })
  })
})

describe.skipIf(SIM_SEED).each(BOT_DIFFICULTIES)('%s bots', (difficulty) => {
  let games: GameRecord[] = []
  let verdicts: Verdict[] = []
  let counts: Counts = {}

  beforeAll(() => {
    games = Array.from({ length: GAMES }, (_, i) => simulate(setupFor(difficulty, i + 1)))
    verdicts = games.map(inspect)
    counts = tally(verdicts)
    console.log(difficulty, counts)
  })

  it('never break a rule of conduct', () => {
    const faulty = games.flatMap((game, i) => (verdicts[i]!.violations.length ? [`${transcript(game)}\n${verdicts[i]!.violations.join('\n')}`] : []))
    expect(faulty.join('\n\n')).toBe('')
  })

  it('seldom contradict an honest crewmate', () => {
    expect(rate(counts, 'crewFalseContradictions', 'crewContradictions')).toBeLessThanOrEqual(0.25)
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
