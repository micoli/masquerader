import type { Building } from '../building/building'
import { distance, type Player } from '../core/player'
import type { Point } from '../core/types'
import type { Scene, Thinker } from './botScene'
import { PROFILES, type Profile } from './difficulty'

export const SUSPICION_RANGE = 5

export class BotEyes {
  clock = 0

  constructor(private readonly scene: Scene) {}

  get building(): Building {
    return this.scene.building()
  }

  profile(): Profile {
    return PROFILES[this.scene.difficulty()]
  }

  thinkers(): Thinker[] {
    return this.scene.players().filter((p): p is Thinker => !!p.brain)
  }

  crew(): Player[] {
    return this.scene.players().filter((p) => p.alive && !p.waiting && p.role === 'crewmate')
  }

  living(id: string | null): boolean {
    return this.scene.players().some((p) => p.id === id && p.alive)
  }

  pick<T>(list: T[]): T | undefined {
    return list[Math.floor(this.scene.random() * list.length)]
  }

  isWatched(actor: Player, victim?: Player): boolean {
    return this.scene.players().some((p) => p !== victim && p.alive && !p.waiting && p.role === 'crewmate' && this.scene.watches(p, actor))
  }

  closestTo(bot: Thinker, spot: Point, among: Player[]): string | undefined {
    return [...bot.brain.sightings]
      .filter(([id, seen]) => among.some((p) => p.id === id) && this.clock - seen.time <= this.profile().memorySeconds)
      .filter(([, seen]) => distance(seen, spot) <= SUSPICION_RANGE)
      .sort(([, a], [, b]) => distance(a, spot) - distance(b, spot))[0]?.[0]
  }
}
