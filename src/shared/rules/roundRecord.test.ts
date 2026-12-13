import { describe, expect, it } from 'vitest'
import { wearing } from '../core/outfit.fixture'
import { RoundRecord } from './roundRecord'

const entrant = (id: string, role: 'crewmate' | 'impostor' = 'crewmate', steps = 4) => ({
  id,
  name: id.toUpperCase(),
  color: '#fff',
  outfit: wearing('character-male-a'),
  bot: false,
  role,
  special: null,
  lover: null,
  steps,
  points: steps * 2,
})

const newRecord = () => new RoundRecord([entrant('a', 'impostor', 0), entrant('b'), entrant('c'), entrant('d')])

const summaryOf = (record: RoundRecord, id: string) => record.summarize('ejection', 0.5, 'crewmate').players.find((p) => p.id === id)!

describe('round record', () => {
  it('gives survivors the whole round as survival time', () => {
    const record = newRecord()
    record.tick(30)
    record.tick(12)
    const summary = record.summarize('parity', 0.25, 'impostor')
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
    record.stepDone('b', 1)
    record.stepDone('b', 3)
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

  it('scores the tasks done, less so the later they are done', () => {
    const early = newRecord()
    early.stepDone('b', 4)
    const late = newRecord()
    late.tick(600)
    late.stepDone('b', 4)
    expect(summaryOf(early, 'b').scoreLines.tasks).toBeGreaterThan(summaryOf(late, 'b').scoreLines.tasks!)
    expect(summaryOf(late, 'b').scoreLines.tasks).toBe(Math.round((4 * 0.5 * 50) / 8))
  })

  it('counts the reports apart from the other meetings', () => {
    const record = newRecord()
    record.callMeeting('b', true)
    record.callMeeting('b')
    expect(summaryOf(record, 'b')).toMatchObject({ meetings: 2, reports: 1 })
  })

  it('gives the impostors points for what they did, and the winning side a bonus', () => {
    const record = newRecord()
    record.kill('a', 'b')
    record.sabotage('a')
    record.vent('a')
    const summary = record.summarize('parity', 0, 'impostor')
    const impostor = summary.players.find((p) => p.id === 'a')!
    expect(impostor.scoreLines).toEqual({ kills: 20, sabotages: 5, vents: 2, victory: 10 })
    expect(impostor.score).toBe(37)
    expect(summary.players.find((p) => p.id === 'c')!.scoreLines.victory).toBeUndefined()
  })

  it('counts the skips apart from the votes', () => {
    const record = newRecord()
    record.votes({ b: null, c: 'a' }, (id) => (id === 'a' ? 'impostor' : 'crewmate'))
    expect(summaryOf(record, 'b')).toMatchObject({ votes: 1, skips: 1 })
    expect(summaryOf(record, 'c')).toMatchObject({ votes: 1, skips: 0 })
  })

  it('checks the accusations against what happened since the last meeting', () => {
    const record = newRecord()
    record.kill('a', 'd')
    record.accusation('b', 'sawKill', 'a')
    record.accusation('b', 'sawVent', 'a')
    record.adjourn()
    record.accusation('c', 'sawKill', 'a')
    expect(summaryOf(record, 'b')).toMatchObject({ remarks: 2, trueRemarks: 1 })
    expect(summaryOf(record, 'c')).toMatchObject({ remarks: 1, trueRemarks: 0 })
  })

  it('measures the delay of the remarks from the start of the meeting', () => {
    const record = newRecord()
    record.tick(10)
    record.callMeeting('b')
    record.tick(2)
    record.alibi('c', true)
    record.tick(4)
    record.contradiction('c', false)
    expect(summaryOf(record, 'c')).toMatchObject({ remarks: 2, trueRemarks: 1, remarkDelay: 4, falseAlibis: 0 })
    expect(summaryOf(record, 'b').remarkDelay).toBeNull()
  })

  it('ignores players who are not part of the round', () => {
    const record = newRecord()
    record.stepDone('z', 1)
    record.kill('a', 'z')
    expect(record.summarize('tasks', 1, 'crewmate').players.map((p) => p.id)).toEqual(['a', 'b', 'c', 'd'])
  })
})
