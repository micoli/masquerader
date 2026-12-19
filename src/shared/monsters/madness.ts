import { Bot } from '../bots/bot'
import type { Building } from '../building/building'
import type { Shut } from '../building/doors'
import { PLAYER_SPEED } from '../core/config'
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
