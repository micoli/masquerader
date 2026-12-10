import type { Fate, PlayerSummary, Role, RoundSummary, VictoryCause } from '../core/types'
import type { Outfit } from '../core/outfit'

export interface Entrant {
  id: string
  name: string
  color: string
  outfit: Outfit
  bot: boolean
  role: Role
  steps: number
}

type Entry = Omit<PlayerSummary, 'survival'> & { end: number | null }

// What every player of a round did, kept even for those who left before its end.
export class RoundRecord {
  private clock = 0
  private readonly entries = new Map<string, Entry>()

  constructor(entrants: Entrant[]) {
    entrants.forEach(({ steps, ...identity }) =>
      this.entries.set(identity.id, {
        ...identity,
        fate: 'survived',
        killer: null,
        end: null,
        distance: 0,
        steps: 0,
        totalSteps: steps,
        kills: 0,
        sabotages: 0,
        vents: 0,
        meetings: 0,
        votes: 0,
        rightVotes: 0,
        falseAlibis: 0,
        rightContradictions: 0,
      }),
    )
  }

  tick(dt: number): void {
    this.clock += dt
  }

  walk(id: string, length: number): void {
    const entry = this.entries.get(id)
    if (entry) entry.distance += length
  }

  stepDone(id: string): void {
    const entry = this.entries.get(id)
    if (entry) entry.steps++
  }

  sabotage(id: string): void {
    const entry = this.entries.get(id)
    if (entry) entry.sabotages++
  }

  vent(id: string): void {
    const entry = this.entries.get(id)
    if (entry) entry.vents++
  }

  callMeeting(id: string): void {
    const entry = this.entries.get(id)
    if (entry) entry.meetings++
  }

  kill(killer: string, victim: string): void {
    if (!this.settle(victim, 'killed')) return
    this.entries.get(victim)!.killer = killer
    const entry = this.entries.get(killer)
    if (entry) entry.kills++
  }

  eject(id: string): void {
    this.settle(id, 'ejected')
  }

  desert(id: string): void {
    this.settle(id, 'deserted')
  }

  alibi(id: string, truthful: boolean): void {
    const entry = this.entries.get(id)
    if (entry && !truthful) entry.falseAlibis++
  }

  contradiction(id: string, rightly: boolean): void {
    const entry = this.entries.get(id)
    if (entry && rightly) entry.rightContradictions++
  }

  votes(ballots: Record<string, string | null>, roleOf: (id: string) => Role | null): void {
    Object.entries(ballots).forEach(([voter, target]) => {
      const entry = this.entries.get(voter)
      if (!entry) return
      entry.votes++
      if (target !== null && roleOf(target) === 'impostor') entry.rightVotes++
    })
  }

  summarize(cause: VictoryCause, progress: number): RoundSummary {
    return {
      cause,
      duration: this.clock,
      progress,
      players: [...this.entries.values()].map(({ end, ...entry }) => ({ ...entry, survival: end ?? this.clock })),
    }
  }

  private settle(id: string, fate: Fate): boolean {
    const entry = this.entries.get(id)
    if (!entry || entry.fate !== 'survived') return false
    entry.fate = fate
    entry.end = this.clock
    return true
  }
}
