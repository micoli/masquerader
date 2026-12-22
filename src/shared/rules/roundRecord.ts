import type { Outfit } from '../core/outfit'
import type { Fate, PlayerSummary, Remark, Role, RoundSummary, VictoryCause, Winner } from '../core/types'
import type { SpecialRole } from '../roles/roles'
import { scoreLines, taskValue, totalOf } from './scoring'
import { awardTitles } from './titles'

export interface Entrant {
  id: string
  name: string
  color: string
  outfit: Outfit
  bot: boolean
  role: Role
  special: SpecialRole | null
  lover: string | null
  steps: number
  points: number
}

type Entry = Omit<PlayerSummary, 'survival' | 'remarkDelay' | 'titles' | 'score' | 'scoreLines' | 'won'> & {
  end: number | null
  delays: number
  taskPoints: number
  taskBudget: number
}

// What every player of a round did, kept even for those who left before its end.
export class RoundRecord {
  private clock = 0
  private readonly entries = new Map<string, Entry>()
  private meetingAt = 0
  // Who did what since the last meeting, to tell whether an accusation is true.
  private readonly killers = new Set<string>()
  private readonly venters = new Set<string>()

  constructor(entrants: Entrant[]) {
    entrants.forEach(({ steps, points, ...identity }) =>
      this.entries.set(identity.id, {
        ...identity,
        fate: 'survived',
        killer: null,
        end: null,
        distance: 0,
        steps: 0,
        totalSteps: steps,
        reports: 0,
        taskPoints: 0,
        taskBudget: identity.role === 'crewmate' ? points : 0,
        uses: 0,
        seals: 0,
        cures: 0,
        kills: 0,
        sabotages: 0,
        vents: 0,
        meetings: 0,
        votes: 0,
        skips: 0,
        rightVotes: 0,
        falseAlibis: 0,
        rightContradictions: 0,
        remarks: 0,
        trueRemarks: 0,
        delays: 0,
        rightPredictions: 0,
      }),
    )
  }

  identify(id: string, name: string, outfit: Outfit): void {
    const entry = this.entries.get(id)
    if (!entry) return
    entry.name = name
    entry.outfit = outfit
  }

  tick(dt: number): void {
    this.clock += dt
  }

  walk(id: string, length: number): void {
    const entry = this.entries.get(id)
    if (entry) entry.distance += length
  }

  stepDone(id: string, points: number): void {
    const entry = this.entries.get(id)
    if (!entry) return
    entry.steps++
    if (entry.role === 'crewmate') entry.taskPoints += points * taskValue(this.clock)
  }

  power(id: string): void {
    const entry = this.entries.get(id)
    if (entry) entry.uses++
  }

  cure(id: string): void {
    const entry = this.entries.get(id)
    if (entry) entry.cures++
  }

  seal(id: string): void {
    const entry = this.entries.get(id)
    if (entry) entry.seals++
  }

  // A record saved by an older version has no such count.
  predicted(id: string): void {
    const entry = this.entries.get(id)
    if (entry) entry.rightPredictions = (entry.rightPredictions ?? 0) + 1
  }

  heartbreak(id: string): void {
    this.settle(id, 'heartbroken')
  }

  revive(id: string): void {
    const entry = this.entries.get(id)
    if (!entry) return
    entry.fate = 'survived'
    entry.end = null
    entry.killer = null
  }

  sabotage(id: string): void {
    const entry = this.entries.get(id)
    if (entry) entry.sabotages++
  }

  vent(id: string): void {
    const entry = this.entries.get(id)
    if (!entry) return
    entry.vents++
    this.venters.add(id)
  }

  callMeeting(id: string, reported = false): void {
    this.meetingAt = this.clock
    const entry = this.entries.get(id)
    if (!entry) return
    entry.meetings++
    if (reported) entry.reports++
  }

  adjourn(): void {
    this.killers.clear()
    this.venters.clear()
  }

  kill(killer: string, victim: string): void {
    if (!this.settle(victim, 'killed')) return
    this.entries.get(victim)!.killer = killer
    this.killers.add(killer)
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
    if (!entry) return
    if (!truthful) entry.falseAlibis++
    this.remark(entry, truthful)
  }

  contradiction(id: string, rightly: boolean): void {
    const entry = this.entries.get(id)
    if (!entry) return
    if (rightly) entry.rightContradictions++
    this.remark(entry, rightly)
  }

  accusation(id: string, remark: Remark, about: string): void {
    const entry = this.entries.get(id)
    if (!entry) return
    this.remark(entry, (remark === 'sawKill' ? this.killers : this.venters).has(about))
  }

  votes(ballots: Record<string, string | null>, roleOf: (id: string) => Role | null): void {
    Object.entries(ballots).forEach(([voter, target]) => {
      const entry = this.entries.get(voter)
      if (!entry) return
      entry.votes++
      if (target === null) entry.skips++
      if (target !== null && roleOf(target) === 'impostor') entry.rightVotes++
    })
  }

  summarize(cause: VictoryCause, progress: number, winner: Winner, winners?: ReadonlySet<string>): RoundSummary {
    const crewmates = [...this.entries.values()].filter(({ role }) => role === 'crewmate').length
    const players = [...this.entries.values()].map(({ end, delays, taskPoints, taskBudget, ...entry }) => {
      const won = winners ? winners.has(entry.id) : entry.role === winner
      const lines = scoreLines({ ...entry, taskPoints, taskBudget, crewmates, won })
      return {
        ...entry,
        won,
        score: totalOf(lines),
        scoreLines: lines,
        survival: end ?? this.clock,
        remarkDelay: entry.remarks ? delays / entry.remarks : null,
        titles: [],
      }
    })
    const titles = awardTitles(players)
    return { cause, duration: this.clock, progress, players: players.map((player) => ({ ...player, titles: titles.get(player.id) ?? [] })) }
  }

  private remark(entry: Entry, truthful: boolean): void {
    entry.remarks++
    entry.delays += this.clock - this.meetingAt
    if (truthful) entry.trueRemarks++
  }

  private settle(id: string, fate: Fate): boolean {
    const entry = this.entries.get(id)
    if (entry?.fate !== 'survived') return false
    entry.fate = fate
    entry.end = this.clock
    return true
  }
}
