import type { Building } from '../building/building'
import { locate } from '../building/locate'
import { distance, type Player } from '../core/player'
import type { Body, Note, Phase, Point, PowerView, SabotageKind } from '../core/types'
import { isCurable } from '../monsters/infection'
import type { Meeting } from '../rules/meeting'
import { isAt } from '../rules/sabotage'
import {
  DARK_ROOM_SECONDS,
  DISGUISE_SECONDS,
  FIREFIGHTER_SECONDS,
  GAMBLER_WINS,
  isNeutral,
  OPENING_POWER_COOLDOWN,
  POWER_REACH,
  PRACTICE_COOLDOWN,
  REGISTER_DELAY,
  SCENT_SECONDS,
  SPECS,
  type SpecialRole,
} from './roles'

export interface Corpse extends Body {
  // A body left by the illusionist, which vanishes when reported.
  fake?: boolean
}

// What the powers need of the game around them.
export interface PowerHost {
  building: () => Building
  phase: () => Phase
  players: () => Player[]
  random: () => number
  watches: (viewer: Player, target: Point) => boolean
  meeting: () => Meeting | null
  corpses: () => Corpse[]
  sabotageKind: () => SabotageKind | null
  sabotageReady: () => boolean
  repair: () => void
  murder: (killerId: string, victim: Player) => void
  revive: (player: Player) => void
  used: (id: string) => void
  darkEnded: () => void
}

interface Poison {
  victim: string
  by: string
  seconds: number
}

interface Scent {
  by: string
  target: string
  seconds: number
  trail: Point[]
}

interface Sample {
  at: number
  rooms: Map<string, string | null>
}

export interface PowersState {
  clock: number
  poisons: Poison[]
  scents: Scent[]
  watching: Map<string, string>
  places: Map<string, string | null>
  history: Sample[]
  notes: Map<string, Note[]>
  muted: Set<string>
  wards: Map<string, string>
  wins: Map<string, number>
  blackmailed: Map<string, string>
  holds: Map<string, number>
  dark: { room: string; seconds: number } | null
  achieved: Set<string>
  sampledAt: number
  trailedAt: number
}

const HISTORY_SAMPLES = 16
const TRAIL_STEP = 0.4
export const TRAIL_POINTS = 60

const emptyState = (): PowersState => ({
  clock: 0,
  poisons: [],
  scents: [],
  watching: new Map(),
  places: new Map(),
  history: [],
  notes: new Map(),
  muted: new Set(),
  wards: new Map(),
  wins: new Map(),
  blackmailed: new Map(),
  holds: new Map(),
  dark: null,
  achieved: new Set(),
  sampledAt: 0,
  trailedAt: 0,
})

export interface PowerUse {
  target?: string | null
  about?: string | null
  room?: string
}

const roomOf = (building: Building, point: Point): string | null => {
  const spot = locate(building, point)
  return spot && 'room' in spot ? spot.room : null
}

// The camp that tells whether two players are on the same team: every neutral stands alone.
const campOf = (player: Player): string => (isNeutral(player.special) ? player.id : (player.role ?? 'crewmate'))

export class Powers {
  private state = emptyState()

  constructor(private readonly host: PowerHost) {}

  save(): PowersState {
    return this.state
  }

  load(state: PowersState): void {
    this.state = state
  }

  get achieved(): ReadonlySet<string> {
    return this.state.achieved
  }

  get darkRoom(): string | null {
    return this.state.dark?.room ?? null
  }

  begin(players: Player[]): void {
    this.state = emptyState()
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
  ready(player: Player, practice = false): void {
    const spec = player.special && SPECS[player.special]
    const opening = !practice && spec?.rhythm === 'cooldown' ? Math.min(spec.cooldown ?? 0, OPENING_POWER_COOLDOWN) : 0
    player.power = { cooldown: opening, spent: false, uses: 0 }
    player.disguise = null
    player.disruptions = 0
    this.state.wards.delete(player.id)
    this.state.watching.delete(player.id)
    this.state.scents = this.state.scents.filter((scent) => scent.by !== player.id)
    this.state.notes.delete(player.id)
  }

  // Positions and rooms remembered from the previous building mean nothing in the new one.
  buildingChanged(): void {
    this.state.scents = []
    this.state.places.clear()
    this.state.history = []
  }

  notebook(id: string): Note[] {
    return this.state.notes.get(id) ?? []
  }

  trailOf(id: string): Point[] {
    return this.state.scents.find((scent) => scent.by === id)?.trail ?? []
  }

  isPoisoned(id: string): boolean {
    return this.state.poisons.some((poison) => poison.victim === id)
  }

  isMuted(id: string): boolean {
    return this.state.muted.has(id)
  }

  mutedPlayers(): Set<string> {
    return new Set(this.state.muted)
  }

  winsOf(id: string): number {
    return this.state.wins.get(id) ?? 0
  }

  // A meeting ends protection and disguises.
  meetingCalled(): void {
    this.state.wards.clear()
    this.host.players().forEach((player) => (player.disguise = null))
  }

  adjourned(): void {
    this.state.muted.clear()
    this.host.players().forEach((player) => {
      if (player.special && SPECS[player.special].rhythm === 'meeting') player.power.spent = false
    })
  }

  // A kill that a bodyguard foils; the bodyguard is warned.
  foiled(victim: Player): boolean {
    const [guard] = [...this.state.wards].find(([, ward]) => ward === victim.id) ?? []
    const bodyguard = this.host.players().find((p) => p.id === guard)
    if (!bodyguard?.alive) return false
    this.note(bodyguard.id, { kind: 'warning', victim: victim.id })
    return true
  }

  poison(killer: Player, victim: Player, seconds: number): void {
    this.state.poisons.push({ victim: victim.id, by: killer.id, seconds })
  }

  // The nearest witness of a death is silenced during the next meeting.
  killed(killer: Player, victim: Player): void {
    if (killer.special !== 'blackWidow') return
    const [witness] = this.host
      .players()
      .filter((p) => p !== killer && p !== victim && p.alive && !p.waiting && !p.vent && this.host.watches(p, victim))
      .sort((a, b) => distance(a, victim) - distance(b, victim))
    if (witness) this.state.muted.add(witness.id)
  }

  // A body reported: a fake one vanishes, and a real one hides the fake of the same player.
  clearFakes(): void {
    const bodies = this.host.corpses()
    for (let i = bodies.length - 1; i >= 0; i--) if (bodies[i]!.fake) bodies.splice(i, 1)
  }

  dropFakeOf(id: string): void {
    const bodies = this.host.corpses()
    for (let i = bodies.length - 1; i >= 0; i--) if (bodies[i]!.fake && bodies[i]!.id === id) bodies.splice(i, 1)
  }

  entersVent(player: Player): void {
    player.disguise = null
  }

  tick(dt: number, practice: boolean): void {
    const state = this.state
    state.clock += dt
    const players = this.host.players()
    players.forEach((player) => {
      player.power.cooldown = Math.max(0, player.power.cooldown - dt)
      if (!player.disguise) return
      player.disguise.seconds -= dt
      if (player.disguise.seconds <= 0) player.disguise = null
    })
    this.sample(players)
    this.pursue(dt, players)
    if (practice) return
    this.ripen(dt)
    this.hold(dt, players)
    if (!state.dark || (state.dark.seconds -= dt) > 0) return
    state.dark = null
    this.host.darkEnded()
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

  view(player: Player, practice: boolean): PowerView | null {
    const role = player.special
    if (!role) return null
    const spec = SPECS[role]
    const held = this.state.holds.get(player.id)
    if (spec.rhythm === 'passive') {
      if (role === 'firefighter') return this.shape(player, false, null, held ?? null, null)
      if (role === 'gambler') return this.shape(player, false, null, null, this.winsOf(player.id))
      return null
    }
    const wait = this.waiting(player, practice)
    const target = spec.aim === 'near' ? (this.nearest(player, role)?.id ?? null) : null
    const needsTarget = spec.aim === 'near' && !target
    const needsEjected = role === 'valet' && !this.host.players().some((p) => p.ejected && p.role === 'impostor')
    const meetingOnly = role === 'falseWitness'
    const stage = this.host.meeting()?.stage
    const open = meetingOnly ? stage === 'discussion' || stage === 'voting' : this.host.phase() === 'playing' || practice
    const ready =
      open && player.alive && !player.vent && !wait && player.power.cooldown === 0 && !needsTarget && !needsEjected && this.allowed(role)
    const active = player.disguise ? Math.ceil(player.disguise.seconds) : null
    return this.shape(player, ready, wait, active, null, target)
  }

  // Applies the power; false when it could not be used.
  use(player: Player, action: PowerUse, practice: boolean): boolean {
    const view = this.view(player, practice)
    if (!view?.ready || !player.special) return false
    if (!this.apply(player, player.special, action)) return false
    this.spend(player, player.special, practice)
    return true
  }

  private shape(
    player: Player,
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

  private waiting(player: Player, practice: boolean): PowerView['wait'] {
    const spec = SPECS[player.special!]
    if (practice || !player.power.spent) return null
    return spec.rhythm === 'meeting' ? 'meeting' : 'round'
  }

  private allowed(role: SpecialRole): boolean {
    if (role !== 'prompter') return true
    return this.host.sabotageReady() && !this.state.dark
  }

  private spend(player: Player, role: SpecialRole, practice: boolean): void {
    const spec = SPECS[role]
    player.power.uses++
    this.host.used(player.id)
    if (practice) return void (player.power.cooldown = PRACTICE_COOLDOWN)
    if (spec.rhythm === 'cooldown') player.power.cooldown = spec.cooldown ?? 0
    if (spec.rhythm === 'meeting' || spec.rhythm === 'round') player.power.spent = true
  }

  private apply(player: Player, role: SpecialRole, action: PowerUse): boolean {
    const others = this.host.players().filter((p) => p !== player && p.alive && !p.waiting)
    const named = others.find((p) => p.id === action.target)
    switch (role) {
      case 'butler':
        return this.consult(player)
      case 'bodyguard':
        if (!named) return false
        this.state.wards.set(player.id, named.id)
        return true
      case 'perfumer':
        if (!named) return false
        this.state.scents = this.state.scents.filter((scent) => scent.by !== player.id)
        this.state.scents.push({ by: player.id, target: named.id, seconds: SCENT_SECONDS, trail: [] })
        return true
      case 'doorman':
        if (!action.room || !Object.hasOwn(this.host.building().rooms, action.room)) return false
        this.state.watching.set(player.id, action.room)
        return true
      case 'fortuneTeller':
        return this.draw(player, others, action.target ?? this.nearest(player, role)?.id)
      case 'pickpocket': {
        const victim = others.find((p) => p.id === (action.target ?? this.nearest(player, role)?.id))
        if (!victim) return false
        victim.working = null
        victim.disruptions++
        return true
      }
      case 'forger': {
        const model = others.find((p) => p.id === (action.target ?? this.nearest(player, role)?.id))
        if (!model) return false
        player.disguise = { as: model.id, seconds: DISGUISE_SECONDS }
        return true
      }
      case 'prompter':
        if (!action.room || !Object.hasOwn(this.host.building().rooms, action.room)) return false
        this.state.dark = { room: action.room, seconds: DARK_ROOM_SECONDS }
        return true
      case 'illusionist':
        return this.leaveFake(player, others)
      case 'falseWitness':
        return this.forge(others, action)
      case 'valet': {
        const dead = this.host.players().find((p) => p.ejected && p.role === 'impostor')
        if (!dead) return false
        this.host.revive(dead)
        return true
      }
      default:
        return false
    }
  }

  private consult(player: Player): boolean {
    const { history, clock } = this.state
    const sample = [...history].reverse().find((candidate) => candidate.at <= clock - REGISTER_DELAY) ?? history[0]
    if (!sample) return false
    const rooms = new Map<string, string[]>()
    sample.rooms.forEach((room, id) => {
      if (room) rooms.set(room, [...(rooms.get(room) ?? []), id])
    })
    this.note(player.id, { kind: 'register', rooms: [...rooms].map(([room, players]) => ({ room, players })) })
    return true
  }

  private draw(player: Player, others: Player[], targetId: string | null | undefined): boolean {
    const target = others.find((p) => p.id === targetId)
    if (!target) return false
    const rest = others.filter((p) => p !== target)
    const other = rest[Math.floor(this.host.random() * rest.length)]
    if (!other) return false
    this.note(player.id, {
      kind: 'fortune',
      a: target.id,
      b: other.id,
      same: campOf(target) === campOf(other),
      ...(isCurable(target) ? { sick: true } : {}),
    })
    return true
  }

  private leaveFake(player: Player, others: Player[]): boolean {
    const models = others.filter((p) => p.role === 'crewmate')
    const model = models[Math.floor(this.host.random() * models.length)]
    if (!model) return false
    this.host.corpses().push({ id: model.id, x: player.x, y: player.y, fake: true })
    return true
  }

  private forge(others: Player[], { target, about }: PowerUse): boolean {
    const meeting = this.host.meeting()
    const author = others.find((p) => p.id === target)
    const suspect = this.host.players().find((p) => p.id === about && p.alive && !p.waiting)
    if (!meeting || !author || !suspect || suspect === author || meeting.stage === 'result') return false
    return meeting.say({ from: author.id, remark: 'suspect', about: suspect.id }, false)
  }

  // The nearest player in reach and in sight whom the power can act upon.
  private nearest(player: Player, role: SpecialRole): Player | undefined {
    const fits = (p: Player) => {
      if (role === 'forger') return p.role !== 'impostor'
      if (role === 'pickpocket') return p.role === 'crewmate' && !!p.working
      return true
    }
    return this.host
      .players()
      .filter((p) => p !== player && p.alive && !p.waiting && !p.vent && fits(p))
      .filter((p) => distance(player, p) <= POWER_REACH && this.host.watches(player, p))
      .sort((a, b) => distance(player, a) - distance(player, b))[0]
  }

  private note(id: string, note: Note): void {
    this.state.notes.set(id, [...(this.state.notes.get(id) ?? []), note])
  }

  // Where everyone was, a second at a time, and who goes through a door someone watches.
  private sample(players: Player[]): void {
    const { places, watching } = this.state
    players.forEach((player) => {
      if (!player.alive || player.waiting) return void places.delete(player.id)
      if (player.vent) return
      const room = roomOf(this.host.building(), player)
      const before = places.get(player.id)
      places.set(player.id, room)
      if (before === undefined || before === room) return
      watching.forEach((watched, doorman) => {
        if (watched === room) this.note(doorman, { kind: 'door', room, player: player.id, enter: true, at: Math.round(this.state.clock) })
        if (watched === before)
          this.note(doorman, { kind: 'door', room: before, player: player.id, enter: false, at: Math.round(this.state.clock) })
      })
    })
    if (this.state.clock - this.state.sampledAt < 1) return
    this.state.sampledAt = this.state.clock
    this.state.history.push({ at: this.state.clock, rooms: new Map(places) })
    if (this.state.history.length > HISTORY_SAMPLES) this.state.history.shift()
  }

  private pursue(dt: number, players: Player[]): void {
    const { scents } = this.state
    this.state.trailedAt += dt
    const mark = this.state.trailedAt >= TRAIL_STEP
    if (mark) this.state.trailedAt = 0
    this.state.scents = scents.filter((scent) => {
      scent.seconds -= dt
      const target = players.find((p) => p.id === scent.target)
      if (scent.seconds <= 0 || !target?.alive) return false
      if (!mark || target.vent) return true
      scent.trail.push({ x: target.x, y: target.y })
      if (scent.trail.length > TRAIL_POINTS) scent.trail.shift()
      return true
    })
  }

  private ripen(dt: number): void {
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

  // A firefighter standing still at a station of the boiler repairs it alone.
  private hold(dt: number, players: Player[]): void {
    const { holds } = this.state
    const stations = this.host.sabotageKind() === 'boiler' ? this.host.building().sabotage.boiler : []
    players
      .filter((p) => p.special === 'firefighter')
      .forEach((player) => {
        const here = player.alive && !player.vent && !player.moving && stations.some((station) => isAt(player, station))
        if (!here) return void holds.delete(player.id)
        const held = (holds.get(player.id) ?? 0) + dt
        holds.set(player.id, held)
        if (held < FIREFIGHTER_SECONDS) return
        holds.clear()
        this.host.repair()
      })
  }
}
