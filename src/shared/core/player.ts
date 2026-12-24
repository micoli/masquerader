import type { Bot } from '../bots/bot'
import type { SpecialRole } from '../roles/roles'
import type { Following } from '../rules/follow'
import type { Task } from '../rules/tasks'
import type { Vent } from '../rules/vents'
import type { Wardrobe } from './outfit'
import type { PlayerInfo, PlayerState, Point, Role } from './types'

// A player as the rules that need no position know them.
export interface Actor extends Omit<PlayerInfo, 'dead'> {
  role: Role | null
  special: SpecialRole | null
  // The other half of a pair of lovers.
  lover: string | null
  power: PowerState
  // Ejected by a vote, and so a candidate for the valet.
  ejected: boolean
  disruptions: number
  alive: boolean
  announced: boolean
  killCooldown: number
  emergencies: number
  // The task whose station window the player has open.
  working: string | null
}

export interface Player extends Actor, Omit<PlayerState, 'ghost' | 'vented' | 'performing' | 'disguise' | 'glow' | 'held' | 'cocoon'> {
  input: Point
  away: number
  brain: Bot | null
  disguise: Disguise | null
  tasks: Task[]
  // The index of the camera being watched at a screen.
  watching: number | null
  following: Following | null
  vent: Vent | null
  // Seconds since a prowler infected the player, null when healthy; see the stages of the infection.
  infected: number | null
  // Seconds spent in the aura of a madness creature, and the false body it shows this player alone.
  exposure: number
  phantom: { x: number; y: number; as: string; seconds: number } | null
  // Seconds a tentacle has held the player, null when free, and how long another player has been freeing them.
  seized: number | null
  // Held by the cocoon of a lurker rather than by a tentacle.
  cocooned: boolean
  freed: number
  // Seconds during which a freed player cannot be seized again.
  grace: number
  // Holding the action that frees a seized player nearby.
  freeing: boolean
  // Seconds during which a cured player cannot be infected again.
  immune: number
  voice: boolean
  preferredColor: string | null
  wardrobe: Wardrobe
}

export interface PowerState {
  cooldown: number
  // A power used once is spent until the next meeting, or for the round.
  spent: boolean
  uses: number
}

export interface Disguise {
  as: string
  seconds: number
}

export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
