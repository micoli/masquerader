import { describe, expect, it } from 'vitest'
import { inspect } from './coherence'
import type { GameRecord, MeetingRecord, SpokenRemark } from './simulate'

const hall = { room: 'hall' }
const cellar = { room: 'cellar' }

const game = (remarks: SpokenRemark[], votes: MeetingRecord['votes'] = {}): GameRecord => ({
  setup: { difficulty: 'normal', seed: 1, bots: 4, impostors: 2 },
  roles: { a: 'crewmate', b: 'crewmate', i: 'impostor', j: 'impostor' },
  meetings: [{ time: 30, caller: 'a', body: null, truth: { a: hall, b: hall, i: cellar, j: cellar }, remarks, votes, ejected: null }],
  winner: 'crewmate',
  cause: 'tasks',
  duration: 60,
})

describe('coherence', () => {
  it('accepts an impostor lying and a crewmate telling the truth', () => {
    const verdict = inspect(
      game([
        { from: 'a', remark: 'alibi', about: 'b', spot: hall },
        { from: 'i', remark: 'alibi', about: null, spot: hall },
        { from: 'i', remark: 'suspect', about: 'a' },
      ]),
    )
    expect(verdict.violations).toEqual([])
    expect(verdict.counts).toMatchObject({ crewAlibis: 1, impostorFalseAlibis: 1, crewCompanions: 1 })
  })

  it('flags a lying crewmate, a betrayed accomplice and a silent voter', () => {
    const verdict = inspect(
      game(
        [
          { from: 'a', remark: 'alibi', about: null, spot: cellar },
          { from: 'i', remark: 'sawKill', about: 'j' },
        ],
        { a: 'i', i: 'j', b: 'b' },
      ),
    )
    expect(verdict.violations).toEqual([
      'meeting at 30 s: b voted without a word',
      'meeting at 30 s: a, a crewmate, lied about where it was',
      'meeting at 30 s: i gave away its accomplice j',
      'meeting at 30 s: i voted against its accomplice j',
      'meeting at 30 s: b voted for itself',
    ])
  })

  it('flags a bot talking too much and a round that never ends', () => {
    const chatter = Array.from({ length: 4 }, (): SpokenRemark => ({ from: 'a', remark: 'noIdea', about: null }))
    const verdict = inspect({ ...game(chatter), winner: null })
    expect(verdict.violations).toEqual(['the round did not end within 60 s', 'meeting at 30 s: a made 4 remarks'])
  })

  it('counts contradictions aimed at honest crewmates', () => {
    const verdict = inspect(
      game([
        { from: 'a', remark: 'contradiction', about: 'b', spot: cellar },
        { from: 'b', remark: 'contradiction', about: 'i', spot: hall },
      ]),
    )
    expect(verdict.counts).toMatchObject({ crewContradictions: 2, crewFalseContradictions: 1 })
  })
})
