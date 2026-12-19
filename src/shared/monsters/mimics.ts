import { Bot } from '../bots/bot'
import type { Building } from '../building/building'
import type { Shut } from '../building/doors'
import { locate } from '../building/locate'
import { PLAYER_SPEED } from '../core/config'
import { distance, type Player } from '../core/player'
import { move } from '../space/movement'
import type { Monster } from './monsters'

export const MIMIC_LIFE = 25
export const MIMIC_FIRST_DELAY = 10
export const MIMIC_DELAY = 20
// Nobody may stand this close to where a mimic appears, and a mimic vanishes when someone gets this close.
export const MIMIC_APPEAR_DISTANCE = 6
export const MIMIC_VANISH_DISTANCE = 2.5
export const MIMIC_APPEARANCE_TERROR = 3

export interface MimicHost {
  building: () => Building
  shut: () => Shut
  // The living players standing on the floor.
  players: () => Player[]
  // Whether a player sees the point.
  watches: (viewer: Player, target: { x: number; y: number }) => boolean
  random: () => number
  appeared: () => void
}

// The mimics: out of everyone's sight, one takes the look of a living player, walks and pretends for a while, then vanishes.
export class Mimics {
  private readonly minds = new Map<string, Bot>()
  // Seconds before each slot of the round tries to appear.
  private waits: number[] = []

  constructor(private readonly host: MimicHost) {}

  // A new round, or a new meeting: no mimic is left, and the slots wait again.
  reset(count: number, first = true): void {
    this.minds.clear()
    this.waits = Array.from({ length: count }, () => (first ? MIMIC_FIRST_DELAY : MIMIC_DELAY))
  }

  step(monsters: Monster[], dt: number): Monster[] {
    const players = this.host.players()
    const kept = monsters.filter((monster) => monster.kind !== 'mimic' || this.stays(monster, players, dt))
    const present = kept.filter(({ kind }) => kind === 'mimic')
    // A slot whose mimic vanished waits before it tries again.
    this.waits = this.waits.map((wait, slot) => (present.some(({ id }) => id === `mimic-${slot}`) ? MIMIC_DELAY : Math.max(0, wait - dt)))
    const born = this.waits.flatMap((wait, slot) => {
      if (wait > 0 || present.some(({ id }) => id === `mimic-${slot}`)) return []
      const mimic = this.appear(slot, players)
      if (!mimic) return []
      this.waits[slot] = MIMIC_DELAY
      return [mimic]
    })
    kept.filter(({ kind }) => kind === 'mimic').forEach((mimic) => this.walk(mimic, dt))
    return [...kept, ...born]
  }

  private stays(mimic: Monster, players: Player[], dt: number): boolean {
    mimic.life = (mimic.life ?? MIMIC_LIFE) - dt
    if (mimic.life <= 0) return this.vanish(mimic, MIMIC_DELAY)
    const real = players.find((player) => player.id === mimic.as)
    const watchers = players.filter((player) => this.host.watches(player, mimic))
    // Seen close up, or seen together with the player it copies.
    if (watchers.some((player) => distance(player, mimic) <= MIMIC_VANISH_DISTANCE)) return this.vanish(mimic, MIMIC_DELAY)
    if (real && watchers.some((player) => player !== real && this.host.watches(player, real))) return this.vanish(mimic, MIMIC_DELAY)
    return true
  }

  private vanish(mimic: Monster, wait: number): false {
    this.minds.delete(mimic.id)
    const slot = Number(mimic.id.slice('mimic-'.length))
    this.waits[slot] = wait
    return false
  }

  private appear(slot: number, players: Player[]): Monster | undefined {
    const building = this.host.building()
    const copied = players[Math.floor(this.host.random() * players.length)]
    if (!copied) return undefined
    const rooms = Object.keys(building.rooms)
    const mind = new Bot(this.host.random)
    const here = locate(building, copied)
    const room = rooms[Math.floor(this.host.random() * rooms.length)]!
    if (here && 'room' in here && here.room === room) return undefined
    const spot = mind.pointIn(building, room)
    const unseen = players.every((player) => distance(player, spot) > MIMIC_APPEAR_DISTANCE && !this.host.watches(player, spot))
    if (!unseen) return undefined
    this.minds.set(`mimic-${slot}`, mind)
    this.host.appeared()
    return { id: `mimic-${slot}`, kind: 'mimic', x: spot.x, y: spot.y, angle: 0, moving: false, as: copied.id, life: MIMIC_LIFE }
  }

  private walk(mimic: Monster, dt: number): void {
    const mind = this.minds.get(mimic.id) ?? new Bot(this.host.random)
    this.minds.set(mimic.id, mind)
    const way = mind.steer(this.host.building(), mimic, dt, null, this.host.shut())
    mimic.moving = way.x !== 0 || way.y !== 0
    if (!mimic.moving) return
    mimic.angle = Math.atan2(way.y, way.x)
    Object.assign(mimic, move(this.host.building(), mimic, way.x * PLAYER_SPEED * dt, way.y * PLAYER_SPEED * dt, this.host.shut()))
  }
}
