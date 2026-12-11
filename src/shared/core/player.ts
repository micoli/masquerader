import type { Bot } from '../bots/bot'
import type { Task } from '../rules/tasks'
import type { PlayerInfo, PlayerState, Point, Role } from './types'
import type { Vent } from '../rules/vents'

export interface Player extends Omit<PlayerInfo, 'dead'>, Omit<PlayerState, 'ghost' | 'vented' | 'performing'> {
  input: Point
  away: number
  brain: Bot | null
  role: Role | null
  alive: boolean
  announced: boolean
  killCooldown: number
  emergencies: number
  tasks: Task[]
  // The task whose station window the player has open.
  working: string | null
  vent: Vent | null
  voice: boolean
  preferredColor: string | null
}

export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
