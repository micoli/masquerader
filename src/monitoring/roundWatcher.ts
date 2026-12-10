import type { Snapshot } from '../shared/core/types'
import { endAttributes, roundAttributes, type Attributes } from './gameAttributes'

export type UsageEvent = 'round.started' | 'round.ended' | 'round.abandoned'
export type UsageReport = (event: UsageEvent, attributes: Attributes) => void

const inRound = (snapshot: Snapshot) => snapshot.phase === 'playing' || snapshot.phase === 'meeting'

interface Round {
  startedAt: number
  migrated: boolean
}

// Turns the host's snapshots into one record per round: only the host knows the whole round.
export class RoundWatcher {
  private last: Snapshot | null = null
  private round: Round | null = null

  constructor(
    private readonly report: UsageReport,
    private readonly now: () => number = () => performance.now(),
  ) {}

  // A host taking over mid-round, after a host migration, never saw it start.
  observe(snapshot: Snapshot, migrated: boolean): void {
    const previous = this.last
    this.last = snapshot
    if (!previous) {
      if (inRound(snapshot)) this.round = { startedAt: this.now(), migrated }
      return
    }
    if (previous.phase === 'lobby' && snapshot.phase === 'playing') {
      this.round = { startedAt: this.now(), migrated: false }
      return this.report('round.started', roundAttributes(snapshot, false))
    }
    if (!this.round) return
    if (snapshot.phase === 'ended') return this.close('round.ended', snapshot, endAttributes(snapshot))
    if (snapshot.phase === 'lobby') this.close('round.abandoned', snapshot, { reason: 'backToLobby' })
  }

  // With a successor, the round goes on without this host.
  leave(): void {
    const last = this.last
    const abandoned = !!this.round && !!last && !last.successor
    if (abandoned) this.close('round.abandoned', last, { reason: 'hostLeft' })
    this.forget()
  }

  forget(): void {
    this.last = null
    this.round = null
  }

  private close(event: UsageEvent, snapshot: Snapshot, details: Attributes): void {
    const round = this.round!
    this.round = null
    const elapsedSeconds = Math.round((this.now() - round.startedAt) / 1000)
    this.report(event, { ...roundAttributes(snapshot, round.migrated), elapsedSeconds, ...details })
  }
}
