import { Bot } from '../bots/bot'
import type { Building } from '../building/building'
import { NOTHING_SHUT, type Shut } from '../building/doors'
import { CORROSION_SECONDS, PLAYER_SPEED, RESIN_SECONDS, TASK_RANGE } from '../core/config'
import { distance, type Player } from '../core/player'
import type { Point } from '../core/types'
import { move } from '../space/movement'
import { canSee } from '../space/visibility'
import type { Monster } from './monsters'

export const LURKER_SPEED = PLAYER_SPEED * 0.75
export const LURKER_SIGHT = 8
export const COCOON_RANGE = 1
export const LURKER_PATIENCE = 20
export const DUCT_SECONDS = 3
export const RATTLE_SECONDS = 2
export const MELTER_SPEED = PLAYER_SPEED * 0.4
export const MELT_SECONDS = 3
export const MELT_RANGE = 1.5
export const CORROSION_DELAY = 15
export const CORROSION_COOLDOWN = 40
export const BEACON_DUCT_SECONDS = 10
export const BEACON_STUN_SECONDS = 5
const RESIN_SPACING = 1
const RELENTLESS_BOOST = 1.2

export interface Puddle extends Point {
  seconds: number
}

// What the aliens left behind and the beacons of the building, all of it saved for a host migration.
export interface Hive {
  resin: Puddle[]
  corroded: Puddle[]
  // Cells whose shut door was melted open, until the next meeting.
  melted: number[]
  // Seconds before each beacon can be used again.
  beacons: number[]
}

export const emptyHive = (beacons = 0): Hive => ({ resin: [], corroded: [], melted: [], beacons: Array(beacons).fill(0) })

export interface AlienHost {
  building: () => Building
  // The cells shut by doors that have not been melted.
  shut: () => Shut
  // The living players standing on the floor.
  targets: () => Player[]
  // The stations of the tasks and of the sabotages that are not running.
  stations: () => Point[]
  relentless: () => boolean
  cocoon: (id: string) => boolean
  random: () => number
}

export class Aliens {
  private readonly minds = new Map<string, Bot>()
  private readonly melting = new Map<string, number>()

  constructor(private readonly host: AlienHost) {}

  reset(): void {
    this.minds.clear()
    this.melting.clear()
  }

  step(monsters: Monster[], hive: Hive, dt: number): void {
    hive.beacons = hive.beacons.map((seconds) => Math.max(0, seconds - dt))
    hive.resin = fade(hive.resin, dt)
    hive.corroded = fade(hive.corroded, dt)
    monsters.filter(({ kind }) => kind === 'lurker').forEach((lurker) => this.hunt(lurker, dt))
    monsters.filter(({ kind }) => kind === 'melter').forEach((melter) => this.spoil(melter, hive, dt))
  }

  private hunt(lurker: Monster, dt: number): void {
    if (lurker.duct) return this.crawl(lurker, dt)
    const building = this.host.building()
    const shut = this.host.shut()
    // It senses movement only: whoever stands still does not exist.
    const [prey] = this.host
      .targets()
      .filter((p) => p.moving && p.seized === null && p.grace === 0 && canSee(building, lurker, p, LURKER_SIGHT, shut))
      .sort((a, b) => distance(lurker, a) - distance(lurker, b))
    if (prey && distance(lurker, prey) <= COCOON_RANGE && this.host.cocoon(prey.id)) return this.hide(lurker)
    lurker.since = prey ? 0 : (lurker.since ?? 0) + dt
    if (lurker.since >= LURKER_PATIENCE) return this.hide(lurker)
    this.walk(lurker, dt, LURKER_SPEED, prey ?? null, shut)
  }

  hide(lurker: Monster, seconds = DUCT_SECONDS): void {
    lurker.duct = 'hidden'
    lurker.timer = seconds
    lurker.since = 0
    lurker.moving = false
    this.minds.delete(lurker.id)
  }

  private crawl(lurker: Monster, dt: number): void {
    lurker.timer = (lurker.timer ?? 0) - dt
    if (lurker.timer > 0) return
    if (lurker.duct === 'rattle') return void (lurker.duct = undefined)
    const { vents } = this.host.building()
    const exit = vents[Math.floor(this.host.random() * vents.length)]
    if (exit) Object.assign(lurker, { x: exit.x, y: exit.y })
    lurker.duct = 'rattle'
    lurker.timer = RATTLE_SECONDS
  }

  private spoil(melter: Monster, hive: Hive, dt: number): void {
    melter.timer = Math.max(0, (melter.timer ?? CORROSION_DELAY) - dt)
    if (melter.since === undefined) melter.since = 0
    // Stunned by a beacon.
    if (melter.timer > CORROSION_COOLDOWN) return void (melter.moving = false)
    this.melt(melter, hive, dt)
    const target = melter.timer > 0 ? null : this.nextStation(melter, hive)
    if (target && distance(melter, target) <= TASK_RANGE) {
      hive.corroded.push({ x: target.x, y: target.y, seconds: CORROSION_SECONDS })
      melter.timer = CORROSION_COOLDOWN
    }
    const from = { x: melter.x, y: melter.y }
    // It plans straight through shut doors, and waits at them while its acid works.
    this.walk(melter, dt, MELTER_SPEED, target, NOTHING_SHUT)
    melter.since += distance(from, melter)
    if (melter.since < RESIN_SPACING) return
    melter.since = 0
    hive.resin.push({ x: melter.x, y: melter.y, seconds: RESIN_SECONDS })
  }

  private nextStation(melter: Monster, hive: Hive): Point | null {
    const [nearest] = this.host
      .stations()
      .filter((station) => !hive.corroded.some((spot) => distance(spot, station) === 0))
      .sort((a, b) => distance(melter, a) - distance(melter, b))
    return nearest ?? null
  }

  private melt(melter: Monster, hive: Hive, dt: number): void {
    const { width } = this.host.building()
    const near = [...this.host.shut()].filter(
      (cell) => distance(melter, { x: (cell % width) + 0.5, y: Math.floor(cell / width) + 0.5 }) <= MELT_RANGE,
    )
    if (!near.length) return void this.melting.delete(melter.id)
    const held = (this.melting.get(melter.id) ?? 0) + dt
    this.melting.set(melter.id, held)
    if (held < MELT_SECONDS) return
    hive.melted.push(...near)
    this.melting.delete(melter.id)
  }

  private walk(alien: Monster, dt: number, pace: number, goal: Point | null, planned: Shut): void {
    const building = this.host.building()
    const mind = this.minds.get(alien.id) ?? new Bot(this.host.random)
    this.minds.set(alien.id, mind)
    const way = mind.steer(building, alien, dt, goal, planned)
    const speed = pace * (this.host.relentless() ? RELENTLESS_BOOST : 1)
    const from = { x: alien.x, y: alien.y }
    if (way.x !== 0 || way.y !== 0) {
      alien.angle = Math.atan2(way.y, way.x)
      Object.assign(alien, move(building, alien, way.x * speed * dt, way.y * speed * dt, this.host.shut()))
    }
    alien.moving = distance(from, alien) > 0
  }
}

const fade = (puddles: Puddle[], dt: number): Puddle[] =>
  puddles.map((puddle) => ({ ...puddle, seconds: puddle.seconds - dt })).filter(({ seconds }) => seconds > 0)
