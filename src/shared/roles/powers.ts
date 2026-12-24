import type { Building } from '../building/building'
import { locate } from '../building/locate'
import { isAt } from '../building/stations'
import { distance, type Player } from '../core/player'
import type { Body, Point, SabotageKind } from '../core/types'
import { isCurable } from '../monsters/infection'
import { type BasePowerHost, BasePowers, type BasePowersState, emptyBaseState, type PowerUse } from './basePowers'
import {
  DARK_ROOM_SECONDS,
  DISGUISE_SECONDS,
  FIREFIGHTER_SECONDS,
  POWER_REACH,
  REGISTER_DELAY,
  SCENT_SECONDS,
  SPECS,
  type SpecialRole,
} from './roles'

export interface Corpse extends Body {
  // A body left by the illusionist, which vanishes when reported.
  fake?: boolean
}

export interface PowerHost extends BasePowerHost<Player> {
  building: () => Building
  watches: (viewer: Player, target: Point) => boolean
  corpses: () => Corpse[]
  sabotageKind: () => SabotageKind | null
  sabotageReady: () => boolean
  repair: () => void
  revive: (player: Player) => void
  darkEnded: () => void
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

export interface PowersState extends BasePowersState {
  scents: Scent[]
  watching: Map<string, string>
  places: Map<string, string | null>
  history: Sample[]
  muted: Set<string>
  holds: Map<string, number>
  dark: { room: string; seconds: number } | null
  sampledAt: number
  trailedAt: number
}

const HISTORY_SAMPLES = 16
const TRAIL_STEP = 0.4
export const TRAIL_POINTS = 60

const emptyState = (): PowersState => ({
  ...emptyBaseState(),
  scents: [],
  watching: new Map(),
  places: new Map(),
  history: [],
  muted: new Set(),
  holds: new Map(),
  dark: null,
  sampledAt: 0,
  trailedAt: 0,
})

const roomOf = (building: Building, point: Point): string | null => {
  const spot = locate(building, point)
  return spot && 'room' in spot ? spot.room : null
}

// The powers of the 3D game: those that need a position, a sight or a room, on top of the shared ones.
export class Powers extends BasePowers<Player, PowersState, PowerHost> {
  constructor(host: PowerHost) {
    super(host, emptyState)
  }

  get darkRoom(): string | null {
    return this.state.dark?.room ?? null
  }

  override ready(player: Player, practice = false): void {
    super.ready(player, practice)
    player.disguise = null
    this.state.watching.delete(player.id)
    this.state.scents = this.state.scents.filter((scent) => scent.by !== player.id)
  }

  // Positions and rooms remembered from the previous building mean nothing in the new one.
  buildingChanged(): void {
    this.state.scents = []
    this.state.places.clear()
    this.state.history = []
  }

  trailOf(id: string): Point[] {
    return this.state.scents.find((scent) => scent.by === id)?.trail ?? []
  }

  isMuted(id: string): boolean {
    return this.state.muted.has(id)
  }

  mutedPlayers(): Set<string> {
    return new Set(this.state.muted)
  }

  // A meeting ends disguises too.
  override meetingCalled(): void {
    super.meetingCalled()
    this.host.players().forEach((player) => (player.disguise = null))
  }

  override adjourned(): void {
    this.state.muted.clear()
    super.adjourned()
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
    this.cool(dt)
    const state = this.state
    const players = this.host.players()
    players.forEach((player) => {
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

  protected override heldBy(player: Player): number | null {
    return this.state.holds.get(player.id) ?? null
  }

  protected override activeFor(player: Player): number | null {
    return player.disguise ? Math.ceil(player.disguise.seconds) : null
  }

  protected override targetOf(player: Player, role: SpecialRole): string | null {
    return SPECS[role].aim === 'near' ? (this.nearest(player, role)?.id ?? null) : null
  }

  protected override usable(player: Player, role: SpecialRole, target: string | null, practice: boolean): boolean {
    if (player.vent) return false
    if (role === 'falseWitness') return ['discussion', 'voting'].includes(this.host.meeting()?.stage ?? '')
    if (!super.usable(player, role, target, practice)) return false
    if (SPECS[role].aim === 'near') return !!target
    if (role === 'valet') return this.host.players().some((p) => p.ejected && p.role === 'impostor')
    if (role === 'prompter') return this.host.sabotageReady() && !this.state.dark
    return true
  }

  protected override symptomsOf(player: Player): { sick?: true } {
    return isCurable(player) ? { sick: true } : {}
  }

  protected override apply(player: Player, role: SpecialRole, action: PowerUse): boolean {
    const others = this.othersThan(player)
    const target = action.target ?? this.targetOf(player, role)
    const named = others.find((p) => p.id === target)
    switch (role) {
      case 'butler':
        return this.consult(player)
      case 'perfumer':
        if (!named) return false
        this.state.scents = this.state.scents.filter((scent) => scent.by !== player.id)
        this.state.scents.push({ by: player.id, target: named.id, seconds: SCENT_SECONDS, trail: [] })
        return true
      case 'doorman':
        if (!action.room || !Object.hasOwn(this.host.building().rooms, action.room)) return false
        this.state.watching.set(player.id, action.room)
        return true
      case 'forger':
        if (!named) return false
        player.disguise = { as: named.id, seconds: DISGUISE_SECONDS }
        return true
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
        return super.apply(player, role, { ...action, target })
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
