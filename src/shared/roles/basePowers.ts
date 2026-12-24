import type { Actor } from '../core/player'
import type { Note, Phase, PowerView } from '../core/types'
import type { Meeting } from '../rules/meeting'
import { GAMBLER_WINS, isNeutral, OPENING_POWER_COOLDOWN, PRACTICE_COOLDOWN, SPECS, type SpecialRole } from './roles'

// What the powers need of the game around them, whichever world it is.
export interface BasePowerHost<P extends Actor> {
  phase: () => Phase
  players: () => P[]
  random: () => number
  meeting: () => Meeting | null
  murder: (killerId: string, victim: P) => void
  used: (id: string) => void
}

interface Poison {
  victim: string
  by: string
  seconds: number
}

export interface BasePowersState {
  clock: number
  poisons: Poison[]
  notes: Map<string, Note[]>
  wards: Map<string, string>
  wins: Map<string, number>
  blackmailed: Map<string, string>
  achieved: Set<string>
}

export const emptyBaseState = (): BasePowersState => ({
  clock: 0,
  poisons: [],
  notes: new Map(),
  wards: new Map(),
  wins: new Map(),
  blackmailed: new Map(),
  achieved: new Set(),
})

export interface PowerUse {
  target?: string | null
  about?: string | null
  room?: string
}

// The camp that tells whether two players are on the same team: every neutral stands alone.
const campOf = (player: Actor): string => (isNeutral(player.special) ? player.id : (player.role ?? 'crewmate'))

// The part of the powers that depends on no position: how often they serve, what they note down, protect and poison.
export abstract class BasePowers<P extends Actor, S extends BasePowersState, H extends BasePowerHost<P>> {
  protected state: S

  constructor(
    protected readonly host: H,
    private readonly blank: () => S,
  ) {
    this.state = blank()
  }

  save(): S {
    return this.state
  }

  load(state: S): void {
    this.state = state
  }

  get achieved(): ReadonlySet<string> {
    return this.state.achieved
  }

  begin(players: P[]): void {
    this.state = this.blank()
    players.forEach((player) => this.ready(player))
    players
      .filter((player) => player.special === 'blackmailer')
      .forEach((player) => {
        const others = players.filter((p) => p !== player)
        const target = others[Math.floor(this.host.random() * others.length)]
        if (!target) return
        this.state.blackmailed.set(player.id, target.id)
        this.note(player.id, { kind: 'blackmail', target: target.id })
      })
  }

  // A fresh round, or a new role tried in the lobby.
  ready(player: P, practice = false): void {
    const spec = player.special && SPECS[player.special]
    const opening = !practice && spec?.rhythm === 'cooldown' ? Math.min(spec.cooldown ?? 0, OPENING_POWER_COOLDOWN) : 0
    player.power = { cooldown: opening, spent: false, uses: 0 }
    player.disruptions = 0
    this.state.wards.delete(player.id)
    this.state.notes.delete(player.id)
  }

  notebook(id: string): Note[] {
    return this.state.notes.get(id) ?? []
  }

  isPoisoned(id: string): boolean {
    return this.state.poisons.some((poison) => poison.victim === id)
  }

  winsOf(id: string): number {
    return this.state.wins.get(id) ?? 0
  }

  // A meeting ends protection.
  meetingCalled(): void {
    this.state.wards.clear()
  }

  adjourned(): void {
    this.host.players().forEach((player) => {
      if (player.special && SPECS[player.special].rhythm === 'meeting') player.power.spent = false
    })
  }

  // A kill that a bodyguard foils; the bodyguard is warned.
  foiled(victim: P): boolean {
    const [guard] = [...this.state.wards].find(([, ward]) => ward === victim.id) ?? []
    const bodyguard = this.host.players().find((p) => p.id === guard)
    if (!bodyguard?.alive) return false
    this.note(bodyguard.id, { kind: 'warning', victim: victim.id })
    return true
  }

  poison(killer: P, victim: P, seconds: number): void {
    this.state.poisons.push({ victim: victim.id, by: killer.id, seconds })
  }

  evaluate(meeting: Meeting, ejected: string | null): void {
    meeting.bets.forEach((bet, gambler) => {
      if (bet !== ejected) return
      const wins = this.winsOf(gambler) + 1
      this.state.wins.set(gambler, wins)
      if (wins >= GAMBLER_WINS) this.state.achieved.add(gambler)
    })
    if (!ejected) return
    this.state.blackmailed.forEach((target, blackmailer) => {
      if (target !== ejected) return
      if (this.host.players().find((p) => p.id === blackmailer)?.alive) this.state.achieved.add(blackmailer)
    })
  }

  view(player: P, practice: boolean): PowerView | null {
    const role = player.special
    if (!role) return null
    if (SPECS[role].rhythm === 'passive') {
      if (role === 'firefighter') return this.shape(player, false, null, this.heldBy(player), null)
      if (role === 'gambler') return this.shape(player, false, null, null, this.winsOf(player.id))
      return null
    }
    const wait = this.waiting(player, practice)
    const target = this.targetOf(player, role)
    const ready = player.alive && !wait && player.power.cooldown === 0 && this.usable(player, role, target, practice)
    return this.shape(player, ready, wait, this.activeFor(player), null, target)
  }

  // Applies the power; false when it could not be used.
  use(player: P, action: PowerUse, practice: boolean): boolean {
    const view = this.view(player, practice)
    if (!view?.ready || !player.special) return false
    if (!this.apply(player, player.special, action)) return false
    this.spend(player, player.special, practice)
    return true
  }

  // Seconds a firefighter has held a station of the boiler.
  protected heldBy(_player: P): number | null {
    return null
  }

  // Seconds left of what the power is doing.
  protected activeFor(_player: P): number | null {
    return null
  }

  // Whom the power would act upon without naming anyone.
  protected targetOf(_player: P, _role: SpecialRole): string | null {
    return null
  }

  protected usable(_player: P, _role: SpecialRole, _target: string | null, practice: boolean): boolean {
    return this.host.phase() === 'playing' || practice
  }

  // What else the fortune teller sees of a player.
  protected symptomsOf(_player: P): { sick?: true } {
    return {}
  }

  protected apply(player: P, role: SpecialRole, { target }: PowerUse): boolean {
    const others = this.othersThan(player)
    const named = others.find((p) => p.id === target)
    if (!named) return false
    if (role === 'bodyguard') {
      this.state.wards.set(player.id, named.id)
      return true
    }
    if (role === 'fortuneTeller') return this.draw(player, named, others)
    if (role !== 'pickpocket') return false
    named.working = null
    named.disruptions++
    return true
  }

  protected othersThan(player: P): P[] {
    return this.host.players().filter((p) => p !== player && p.alive && !p.waiting)
  }

  protected note(id: string, note: Note): void {
    this.state.notes.set(id, [...(this.state.notes.get(id) ?? []), note])
  }

  protected cool(dt: number): void {
    this.state.clock += dt
    this.host.players().forEach((player) => (player.power.cooldown = Math.max(0, player.power.cooldown - dt)))
  }

  protected ripen(dt: number): void {
    const due: Poison[] = []
    this.state.poisons = this.state.poisons.filter((poison) => {
      poison.seconds -= dt
      if (poison.seconds > 0) return true
      due.push(poison)
      return false
    })
    due.forEach(({ victim, by }) => {
      const player = this.host.players().find((p) => p.id === victim)
      if (player?.alive && !player.waiting) this.host.murder(by, player)
    })
  }

  private shape(
    player: P,
    ready: boolean,
    wait: PowerView['wait'],
    active: number | null,
    tally: number | null,
    target: string | null = null,
  ): PowerView {
    return {
      aim: SPECS[player.special!].aim,
      ready,
      cooldown: Math.ceil(player.power.cooldown),
      wait,
      target,
      active,
      tally,
    }
  }

  private waiting(player: P, practice: boolean): PowerView['wait'] {
    if (practice || !player.power.spent) return null
    return SPECS[player.special!].rhythm === 'meeting' ? 'meeting' : 'round'
  }

  private spend(player: P, role: SpecialRole, practice: boolean): void {
    const spec = SPECS[role]
    player.power.uses++
    this.host.used(player.id)
    if (practice) return void (player.power.cooldown = PRACTICE_COOLDOWN)
    if (spec.rhythm === 'cooldown') player.power.cooldown = spec.cooldown ?? 0
    if (spec.rhythm === 'meeting' || spec.rhythm === 'round') player.power.spent = true
  }

  private draw(player: P, target: P, others: P[]): boolean {
    const rest = others.filter((p) => p !== target)
    const other = rest[Math.floor(this.host.random() * rest.length)]
    if (!other) return false
    this.note(player.id, {
      kind: 'fortune',
      a: target.id,
      b: other.id,
      same: campOf(target) === campOf(other),
      ...this.symptomsOf(target),
    })
    return true
  }
}
