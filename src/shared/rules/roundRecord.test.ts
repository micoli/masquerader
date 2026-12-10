import { wearing } from '../core/outfit.fixture'
import { describe, expect, it } from 'vitest'
import { RoundRecord } from './roundRecord'

const entrant = (id: string, role: 'crewmate' | 'impostor' = 'crewmate', steps = 4) => ({
  id,
  name: id.toUpperCase(),
  color: '#fff',
  outfit: wearing('character-male-a'),
  bot: false,
  role,
  steps,
})

const newRecord = () => new RoundRecord([entrant('a', 'impostor', 0), entrant('b'), entrant('c'), entrant('d')])

const summaryOf = (record: RoundRecord, id: string) => record.summarize('ejection', 0.5).players.find((p) => p.id === id)!

describe('round record', () => {
  it('gives survivors the whole round as survival time', () => {
    const record = newRecord()
    record.tick(30)
    record.tick(12)
    const summary = record.summarize('parity', 0.25)
    expect(summary.duration).toBe(42)
    expect(summary.progress).toBe(0.25)
    expect(summary.cause).toBe('parity')
    expect(summary.players.find((p) => p.id === 'c')).toMatchObject({ fate: 'survived', survival: 42, killer: null })
  })

  it('stops the survival time at the death and names the killer', () => {
    const record = newRecord()
    record.tick(10)
    record.kill('a', 'b')
    record.tick(20)
    expect(summaryOf(record, 'b')).toMatchObject({ fate: 'killed', killer: 'a', survival: 10 })
    expect(summaryOf(record, 'a')).toMatchObject({ kills: 1, survival: 30 })
  })

  it('counts false alibis and lies exposed', () => {
    const record = newRecord()
    record.alibi('a', false)
    record.alibi('a', true)
    record.contradiction('b', true)
    record.contradiction('b', false)
    expect(summaryOf(record, 'a')).toMatchObject({ falseAlibis: 1 })
    expect(summaryOf(record, 'b')).toMatchObject({ rightContradictions: 1 })
  })

  it('keeps the first fate of a player who leaves after their death', () => {
    const record = newRecord()
    record.tick(5)
    record.eject('c')
    record.tick(5)
    record.desert('c')
    record.desert('d')
    expect(summaryOf(record, 'c')).toMatchObject({ fate: 'ejected', survival: 5 })
    expect(summaryOf(record, 'd')).toMatchObject({ fate: 'deserted', survival: 10 })
  })

  it('counts the steps, the distance and the impostor actions', () => {
    const record = newRecord()
    record.stepDone('b')
    record.stepDone('b')
    record.walk('b', 1.5)
    record.walk('b', 2)
    record.sabotage('a')
    record.vent('a')
    record.vent('a')
    record.callMeeting('b')
    expect(summaryOf(record, 'b')).toMatchObject({ steps: 2, totalSteps: 4, distance: 3.5, meetings: 1 })
    expect(summaryOf(record, 'a')).toMatchObject({ sabotages: 1, vents: 2 })
  })

  it('counts the votes and the ones against an impostor', () => {
    const record = newRecord()
    const roleOf = (id: string) => (id === 'a' ? 'impostor' : 'crewmate')
    record.votes({ b: 'a', c: null, d: 'c', a: 'b' }, roleOf)
    record.votes({ b: 'a', c: 'a' }, roleOf)
    expect(summaryOf(record, 'b')).toMatchObject({ votes: 2, rightVotes: 2 })
    expect(summaryOf(record, 'c')).toMatchObject({ votes: 2, rightVotes: 1 })
    expect(summaryOf(record, 'd')).toMatchObject({ votes: 1, rightVotes: 0 })
  })

  it('ignores players who are not part of the round', () => {
    const record = newRecord()
    record.stepDone('z')
    record.kill('a', 'z')
    expect(record.summarize('tasks', 1).players.map((p) => p.id)).toEqual(['a', 'b', 'c', 'd'])
  })
})
