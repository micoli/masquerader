import { describe, expect, it } from 'vitest'
import type { Actor } from '../core/player'
import { verdict, winnersOf } from './victory'

const actor = (id: string, changes: Partial<Actor> = {}) =>
  ({ id, role: 'crewmate', special: null, lover: null, alive: true, waiting: false, ...changes }) as Actor

const impostor = actor('imp', { role: 'impostor' })

describe('verdict', () => {
  it('lets the round go on while the crew outnumbers the impostors', () => {
    expect(verdict([impostor, actor('a'), actor('b')], 0.5, false)).toBeNull()
  })

  it('does not count the neutrals nor the waiting players in the crew', () => {
    const players = [impostor, actor('a'), actor('b', { special: 'jester' }), actor('c', { waiting: true })]
    expect(verdict(players, 0, false)).toEqual({ winner: 'impostor', cause: 'parity' })
  })

  it('tells a departure from an ejection', () => {
    expect(verdict([actor('a')], 0, true)?.cause).toBe('desertion')
    expect(verdict([actor('a')], 0, false)?.cause).toBe('ejection')
  })

  it('gives the win to the crew once all is done', () => {
    expect(verdict([impostor, actor('a')], 1, false)).toEqual({ winner: 'crewmate', cause: 'tasks' })
  })
})

describe('winnersOf', () => {
  it('adds the neutrals who reached their goal and the lovers who are both alive', () => {
    const players = [
      impostor,
      actor('a', { lover: 'b' }),
      actor('b', { lover: 'a' }),
      actor('c'),
      actor('d', { special: 'gambler' }),
      actor('e', { special: 'gambler' }),
    ]
    expect(winnersOf(players, 'impostor', new Set(['d']))).toEqual(new Set(['imp', 'd', 'a', 'b']))
  })

  it('leaves nobody when nobody wins', () => {
    expect(winnersOf([actor('a')], 'nobody', new Set(['a'])).size).toBe(0)
  })
})
