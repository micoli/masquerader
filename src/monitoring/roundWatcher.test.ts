import { describe, expect, it, vi } from 'vitest'
import { wearing } from '../shared/core/outfit.fixture'
import { DEFAULT_SETTINGS } from '../shared/core/settings'
import type { Phase, PlayerInfo, RoundSummary, Snapshot } from '../shared/core/types'
import { RoundWatcher } from './roundWatcher'

const player = (id: string, bot = false): PlayerInfo => ({
  id,
  name: id,
  color: 'red',
  outfit: wearing('character-male-a'),
  bot,
  connected: true,
  waiting: false,
  dead: false,
})

const summary: RoundSummary = {
  cause: 'tasks',
  duration: 312.4,
  progress: 1,
  players: [
    {
      ...player('host'),
      role: 'crewmate',
      special: null,
      lover: null,
      uses: 0,
      seals: 0,
      cures: 0,
      won: false,
      fate: 'survived',
      killer: null,
      survival: 1,
      distance: 0,
      steps: 4,
      totalSteps: 4,
      score: 90,
      scoreLines: {},
      reports: 0,
      kills: 0,
      sabotages: 0,
      vents: 0,
      meetings: 1,
      votes: 1,
      skips: 0,
      rightVotes: 0,
      falseAlibis: 0,
      rightContradictions: 0,
      remarks: 0,
      trueRemarks: 0,
      remarkDelay: null,
      rightPredictions: 0,
      titles: [],
    },
    {
      ...player('bot-1', true),
      role: 'impostor',
      special: null,
      lover: null,
      uses: 0,
      seals: 0,
      cures: 0,
      won: false,
      fate: 'survived',
      killer: null,
      survival: 1,
      distance: 0,
      steps: 0,
      totalSteps: 0,
      score: 40,
      scoreLines: {},
      reports: 0,
      kills: 2,
      sabotages: 1,
      vents: 3,
      meetings: 0,
      votes: 1,
      skips: 0,
      rightVotes: 0,
      falseAlibis: 1,
      rightContradictions: 0,
      remarks: 1,
      trueRemarks: 0,
      remarkDelay: 3,
      rightPredictions: 0,
      titles: [],
    },
  ],
}

const snapshot = (phase: Phase, changes: Partial<Snapshot> = {}) =>
  ({
    phase,
    building: 'manor',
    settings: DEFAULT_SETTINGS,
    roster: [player('host'), player('guest'), player('bot-1', true), player('bot-2', true)],
    successor: null,
    winner: null,
    summary: null,
    ...changes,
  }) as Snapshot

const watch = () => {
  let clock = 0
  const report = vi.fn()
  const watcher = new RoundWatcher(report, () => clock)
  return { watcher, report, advance: (seconds: number) => (clock += seconds * 1000) }
}

describe('RoundWatcher', () => {
  it('reports a round from its start to its end', () => {
    const { watcher, report, advance } = watch()
    watcher.observe(snapshot('lobby'), false)
    watcher.observe(snapshot('playing'), false)
    advance(300)
    watcher.observe(snapshot('meeting'), false)
    watcher.observe(snapshot('ended', { winner: 'crewmate', summary }), false)
    expect(report.mock.calls.map(([event]) => event)).toEqual(['round.started', 'round.ended'])
    expect(report.mock.calls[0][1]).toMatchObject({ building: 'manor', humans: 2, bots: 2, players: '4-5', migrated: false })
    expect(report.mock.calls[1][1]).toMatchObject({
      winner: 'crewmate',
      cause: 'tasks',
      durationSeconds: 312,
      elapsedSeconds: 300,
      kills: 2,
      sabotages: 1,
      vents: 3,
      meetings: 1,
    })
  })

  it('reports a round left for the lobby as abandoned', () => {
    const { watcher, report } = watch()
    watcher.observe(snapshot('lobby'), false)
    watcher.observe(snapshot('playing'), false)
    watcher.observe(snapshot('lobby'), false)
    expect(report).toHaveBeenLastCalledWith('round.abandoned', expect.objectContaining({ reason: 'backToLobby' }))
  })

  it('reports a round abandoned when the host leaves without a successor', () => {
    const { watcher, report } = watch()
    watcher.observe(snapshot('lobby'), false)
    watcher.observe(snapshot('playing'), false)
    watcher.leave()
    expect(report).toHaveBeenLastCalledWith('round.abandoned', expect.objectContaining({ reason: 'hostLeft' }))
  })

  it('leaves the round to the successor', () => {
    const { watcher, report } = watch()
    watcher.observe(snapshot('lobby'), false)
    watcher.observe(snapshot('playing', { successor: 'guest' }), false)
    watcher.leave()
    expect(report).toHaveBeenCalledTimes(1)
  })

  it('ends a round taken over after a host migration without starting it', () => {
    const { watcher, report } = watch()
    watcher.observe(snapshot('playing'), true)
    watcher.observe(snapshot('ended', { winner: 'impostor', summary }), true)
    expect(report).toHaveBeenCalledTimes(1)
    expect(report).toHaveBeenCalledWith('round.ended', expect.objectContaining({ migrated: true, winner: 'impostor' }))
  })

  it('reports nothing about the lobby', () => {
    const { watcher, report } = watch()
    watcher.observe(snapshot('lobby'), false)
    watcher.leave()
    expect(report).not.toHaveBeenCalled()
  })
})
