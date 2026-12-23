import type { Building } from '../building/building'
import type { Shut } from '../building/doors'
import type { Player } from '../core/player'
import type { BotDifficulty } from '../core/settings'
import type { Action, Actions, Note, Point, SabotageKind } from '../core/types'
import type { Monster } from '../monsters/monsters'
import type { Sabotage } from '../rules/sabotage'
import type { Bot } from './bot'
import type { PowerReach } from './difficulty'

export interface Scene {
  building: () => Building
  players: () => Player[]
  sabotage: () => Sabotage | null
  sabotages: () => SabotageKind[]
  shut: () => Shut
  actionsFor: (player: Player) => Actions
  act: (id: string, action: Action) => void
  advance: (player: Player, taskId: string) => void
  watches: (viewer: Player, target: Point) => boolean
  // The monsters that pass for a player, and whom they copy.
  // The Terror, null outside a horror round, the monsters on the floor and the elder signs ready to use.
  terror?: () => number | null
  monsters?: () => Monster[]
  readySigns?: () => Point[]
  // The stations a melter spoiled and the ultrasonic beacons ready to use.
  corroded?: () => Point[]
  readyBeacons?: () => Point[]
  mimics?: () => { as: string; x: number; y: number }[]
  performing: (player: Player) => boolean
  random: () => number
  // A directed round: impostor bots wait for orders instead of striking.
  directed?: () => boolean
  difficulty: () => BotDifficulty
  notebook: (id: string) => Note[]
  trail: (id: string) => Point[]
  reach: () => PowerReach
}

export type Thinker = Player & { brain: Bot }
