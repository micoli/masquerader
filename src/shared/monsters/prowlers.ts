import { Bot } from '../bots/bot'
import type { Building } from '../building/building'
import type { Shut } from '../building/doors'
import { PLAYER_SPEED } from '../core/config'
import { distance, type Player } from '../core/player'
import type { BotDifficulty } from '../core/settings'
import { move } from '../space/movement'
import { canSee } from '../space/visibility'
import type { Monster } from './monsters'

export const PROWLER_SPEED = PLAYER_SPEED * 0.7
export const PROWLER_BOOST = 1.2
export const PROWLER_SIGHT = 8
export const CONTACT_RANGE = 1
export const CONTACT_SECONDS = 1.5
const ISOLATION_RANGE = 4
// A protected player stops being tried for a few seconds.
const WARDED_PAUSE = -5

export interface ProwlerHost {
  building: () => Building
  shut: () => Shut
  // The living players standing on the floor.
  targets: () => Player[]
  difficulty: () => BotDifficulty
  boosted: () => boolean
  infect: (id: string) => boolean
  random: () => number
}

// What each difficulty makes a prowler hunt: nothing in particular, whoever is nearest, or whoever stands alone.
const pick = (monster: Monster, seen: Player[], all: Player[], difficulty: BotDifficulty): Player | undefined => {
  if (!seen.length || difficulty === 'easy') return undefined
  const byDistance = [...seen].sort((a, b) => distance(monster, a) - distance(monster, b))
  if (difficulty === 'normal') return byDistance[0]
  const company = (player: Player) => all.filter((other) => other !== player && distance(player, other) <= ISOLATION_RANGE).length
  return byDistance.sort((a, b) => company(a) - company(b))[0]
}

// The brains of the prowlers: they wander, or hunt a player they see, and infect whoever they stay close to.
export class Prowlers {
  private readonly minds = new Map<string, Bot>()
  private readonly contacts = new Map<string, number>()

  constructor(private readonly host: ProwlerHost) {}

  // The monsters were put back: the brains forget where they were going.
  reset(): void {
    this.minds.clear()
    this.contacts.clear()
  }

  step(monsters: Monster[], dt: number): void {
    const building = this.host.building()
    const shut = this.host.shut()
    const targets = this.host.targets()
    monsters
      .filter(({ kind }) => kind === 'prowler')
      .forEach((monster) => {
        const mind = this.minds.get(monster.id) ?? new Bot(this.host.random)
        this.minds.set(monster.id, mind)
        const seen = targets.filter((player) => canSee(building, monster, player, PROWLER_SIGHT, shut))
        const goal = pick(monster, seen, targets, this.host.difficulty())
        const way = mind.steer(building, monster, dt, goal ?? null, shut)
        const speed = PROWLER_SPEED * (this.host.boosted() ? PROWLER_BOOST : 1)
        monster.moving = way.x !== 0 || way.y !== 0
        if (monster.moving) {
          monster.angle = Math.atan2(way.y, way.x)
          Object.assign(monster, move(building, monster, way.x * speed * dt, way.y * speed * dt, shut))
        }
        this.touch(monster, targets, dt)
      })
  }

  private touch(monster: Monster, targets: Player[], dt: number): void {
    targets.forEach((player) => {
      const key = `${monster.id}:${player.id}`
      if (distance(monster, player) > CONTACT_RANGE) return void this.contacts.delete(key)
      const held = (this.contacts.get(key) ?? 0) + dt
      this.contacts.set(key, held)
      if (held < CONTACT_SECONDS) return
      this.contacts.set(key, this.host.infect(player.id) ? 0 : WARDED_PAUSE)
    })
  }
}
