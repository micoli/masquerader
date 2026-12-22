import { describe, expect, it } from 'vitest'
import type { PlayerSummary } from '../core/types'
import { awardTitles } from './titles'

const player = (id: string, changes: Partial<PlayerSummary> = {}): Omit<PlayerSummary, 'titles'> =>
  ({
    id,
    role: 'crewmate',
    fate: 'survived',
    distance: 0,
    steps: 0,
    totalSteps: 3,
    votes: 0,
    skips: 0,
    rightVotes: 0,
    kills: 0,
    sabotages: 0,
    remarks: 0,
    trueRemarks: 0,
    remarkDelay: null,
    ...changes,
  }) as Omit<PlayerSummary, 'titles'>

const titlesOf = (players: Omit<PlayerSummary, 'titles'>[], id: string) => awardTitles(players).get(id) ?? []

describe('titles', () => {
  it('gives the seal keeper title to whoever used the most elder signs, at least two', () => {
    const players = [player('a', { seals: 3 }), player('b', { seals: 2 }), player('c', { seals: 1 })]
    expect(titlesOf(players, 'a')).toContain('sealKeeper')
    expect(titlesOf(players, 'b')).not.toContain('sealKeeper')
    expect(titlesOf(players, 'c')).not.toContain('sealKeeper')
    expect(titlesOf([player('d', { seals: 1 })], 'd')).not.toContain('sealKeeper')
  })

  it('gives the oracle title to the most right predictions, at least two, whatever the team', () => {
    const players = [
      player('a', { rightPredictions: 3 }),
      player('b', { rightPredictions: 3, role: 'impostor' }),
      player('c', { rightPredictions: 2 }),
    ]
    expect(titlesOf(players, 'a')).toContain('oracle')
    expect(titlesOf(players, 'b')).toContain('oracle')
    expect(titlesOf(players, 'c')).not.toContain('oracle')
    expect(titlesOf([player('d', { rightPredictions: 1 })], 'd')).not.toContain('oracle')
  })

  it('gives the best worker title to every crewmate who finished their steps', () => {
    const players = [player('a', { steps: 3 }), player('b', { steps: 3 }), player('c', { steps: 2 })]
    expect(titlesOf(players, 'a')).toContain('worker')
    expect(titlesOf(players, 'b')).toContain('worker')
    expect(titlesOf(players, 'c')).not.toContain('worker')
  })

  it('never gives it to an impostor', () => {
    expect(titlesOf([player('a', { role: 'impostor', totalSteps: 0 })], 'a')).toEqual([])
  })

  it('gives the best detective title when every named vote hit an impostor, skips apart', () => {
    const players = [
      player('a', { votes: 2, skips: 1, rightVotes: 1 }),
      player('b', { votes: 2, rightVotes: 1 }),
      player('c', { votes: 1, skips: 1 }),
    ]
    expect(titlesOf(players, 'a')).toContain('detective')
    expect(titlesOf(players, 'b')).not.toContain('detective')
    expect(titlesOf(players, 'c')).not.toContain('detective')
  })

  it('gives the most reliable witness title to the quickest player without any error', () => {
    const players = [
      player('a', { remarks: 2, trueRemarks: 2, remarkDelay: 5 }),
      player('b', { remarks: 3, trueRemarks: 3, remarkDelay: 2 }),
      player('c', { remarks: 2, trueRemarks: 1, remarkDelay: 1 }),
      player('d', { remarks: 1, trueRemarks: 1, remarkDelay: 0.5 }),
    ]
    expect(titlesOf(players, 'b')).toContain('witness')
    ;['a', 'c', 'd'].forEach((id) => expect(titlesOf(players, id)).not.toContain('witness'))
  })

  it('shares the witness title within a second', () => {
    const players = [
      player('a', { remarks: 2, trueRemarks: 2, remarkDelay: 2 }),
      player('b', { remarks: 2, trueRemarks: 2, remarkDelay: 2.8 }),
    ]
    expect(titlesOf(players, 'a')).toContain('witness')
    expect(titlesOf(players, 'b')).toContain('witness')
  })

  it('gives the grand reporter title to those with the most true remarks, three at least', () => {
    const players = [
      player('a', { trueRemarks: 4 }),
      player('b', { trueRemarks: 4 }),
      player('c', { trueRemarks: 3 }),
      player('d', { trueRemarks: 2 }),
    ]
    expect(titlesOf(players, 'a')).toContain('reporter')
    expect(titlesOf(players, 'b')).toContain('reporter')
    expect(titlesOf(players, 'c')).not.toContain('reporter')
    expect(titlesOf([player('d', { trueRemarks: 2 })], 'd')).not.toContain('reporter')
  })

  it('gives the survivor title only when somebody did not survive', () => {
    const alive = [player('a'), player('b')]
    expect(titlesOf(alive, 'a')).not.toContain('survivor')
    const hurt = [player('a'), player('b', { fate: 'killed' })]
    expect(titlesOf(hurt, 'a')).toContain('survivor')
    expect(titlesOf(hurt, 'b')).not.toContain('survivor')
  })

  it('gives the camper title to the survivors who walked the least', () => {
    const players = [player('a', { distance: 5 }), player('b', { distance: 20 }), player('c', { distance: 1, fate: 'killed' })]
    expect(titlesOf(players, 'a')).toContain('camper')
    expect(titlesOf(players, 'b')).not.toContain('camper')
    expect(titlesOf(players, 'c')).not.toContain('camper')
    expect(titlesOf([player('a')], 'a')).not.toContain('camper')
  })

  it('rewards the walker, the killer and the saboteur', () => {
    const players = [
      player('a', { distance: 10 }),
      player('b', { role: 'impostor', totalSteps: 0, distance: 40, kills: 2, sabotages: 1 }),
      player('c', { role: 'impostor', totalSteps: 0, kills: 1, sabotages: 3 }),
    ]
    expect(titlesOf(players, 'b')).toEqual(expect.arrayContaining(['marathon', 'serialKiller']))
    expect(titlesOf(players, 'c')).toEqual(['camper', 'saboteur'])
    expect(titlesOf(players, 'a')).toEqual([])
  })
})
