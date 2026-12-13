import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { SessionState } from './session'
import { TutorialSession } from './tutorialSession'

const ticks = vi.hoisted(() => new Set<() => void>())

vi.mock('@micoli/p2p-game/ticker', () => ({
  startTicker: (_: number, onTick: () => void) => {
    ticks.add(onTick)
    return () => ticks.delete(onTick)
  },
}))

const flush = () => {
  vi.runAllTimers()
  ticks.forEach((tick) => tick())
  vi.runAllTimers()
}

describe('a tutorial session', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => {
    ticks.clear()
    vi.useRealTimers()
  })

  it('starts the round of the lesson at once, alone with bots and with no host controls', () => {
    const session = new TutorialSession('impostor', 'Me')
    const state: { current: SessionState } = { current: { snapshot: null, error: null } }
    session.subscribe((next) => (state.current = next))
    vi.advanceTimersByTime(100)
    flush()
    const snapshot = state.current.snapshot!
    expect(snapshot.phase).toBe('playing')
    expect(snapshot.role).toBe('impostor')
    expect(snapshot.roster.filter((player) => player.bot)).toHaveLength(3)
    expect(session.controls).toBeUndefined()
    expect(session.progress.lesson).toBe('impostor')
    session.leave()
  })
})
