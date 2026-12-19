import { Bot } from '../bots/bot'
import type { Building } from '../building/building'
import type { Shut } from '../building/doors'
import { PLAYER_SPEED } from '../core/config'
import { distance } from '../core/player'
import type { Point } from '../core/types'
import { move } from '../space/movement'
import type { Monster } from './monsters'

export const MADNESS_SPEED = PLAYER_SPEED * 0.4
// How far the aura of a madness creature reaches, and how much it shortens the sight inside it.
export const AURA_RANGE = 4
export const AURA_SIGHT_FACTOR = 0.6
export const AURA_TERROR_PER_SECOND = 0.05
// Seconds in the aura before a false body shows, and how long it lasts.
export const HALLUCINATION_AFTER = 8
export const HALLUCINATION_SECONDS = 20
export const FALSE_ALARM_TERROR = 5

export interface DrifterHost {
  building: () => Building
  shut: () => Shut
  random: () => number
}

// The brains of the madness creatures: they drift from room to room, slowly.
export class Drifters {
  private readonly minds = new Map<string, Bot>()

  constructor(private readonly host: DrifterHost) {}

  reset(): void {
    this.minds.clear()
  }

  step(monsters: Monster[], dt: number): void {
    const building = this.host.building()
    const shut = this.host.shut()
    monsters
      .filter(({ kind }) => kind === 'madness')
      .forEach((monster) => {
        const mind = this.minds.get(monster.id) ?? new Bot(this.host.random)
        this.minds.set(monster.id, mind)
        const way = mind.steer(building, monster, dt, null, shut)
        monster.moving = way.x !== 0 || way.y !== 0
        if (!monster.moving) return
        monster.angle = Math.atan2(way.y, way.x)
        Object.assign(monster, move(building, monster, way.x * MADNESS_SPEED * dt, way.y * MADNESS_SPEED * dt, shut))
      })
  }
}

export const inAura = (monsters: Monster[], point: Point): boolean =>
  monsters.some((monster) => monster.kind === 'madness' && distance(monster, point) <= AURA_RANGE)

interface Haunted extends Point {
  alive: boolean
  waiting: boolean
  exposure: number
  phantom: { seconds: number } | null
}

// The aura of a madness creature: players inside it end up seeing a body that is not there.
// Returns how many players are inside.
export const stepExposure = <P extends Haunted>(
  players: P[],
  monsters: Monster[],
  dt: number,
  haunt: (player: P) => P['phantom'],
): number => {
  let dazed = 0
  players.forEach((player) => {
    if (player.phantom && (player.phantom.seconds -= dt) <= 0) player.phantom = null
    if (!player.alive || player.waiting || !inAura(monsters, player)) return void (player.exposure = Math.max(0, player.exposure - dt))
    dazed++
    player.exposure += dt
    if (player.phantom || player.exposure < HALLUCINATION_AFTER) return
    player.exposure = 0
    player.phantom = haunt(player)
  })
  return dazed
}
