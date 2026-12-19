import type { Dread } from '../core/settings'
import type { Point } from '../core/types'

export const MONSTER_KINDS = ['prowler', 'madness', 'tentacle', 'mimic'] as const

export type MonsterKind = (typeof MONSTER_KINDS)[number]

// The kinds a building places on spawn points; a mimic appears wherever nobody looks.
export const PLACED_KINDS = ['prowler', 'madness', 'tentacle'] as const

export type PlacedKind = (typeof PLACED_KINDS)[number]

// A kind that walks, and so goes back to the spawn point farthest from the players after a meeting.
export const MOBILE_KINDS: MonsterKind[] = ['prowler', 'madness']

export interface MonsterSpawn extends Point {
  kind: PlacedKind
}

export interface Monster extends Point {
  id: string
  kind: MonsterKind
  angle: number
  moving: boolean
  // A mimic: the player it copies, and the seconds it has left.
  as?: string
  life?: number
}

export type MonsterView = Pick<Monster, 'id' | 'kind' | 'x' | 'y' | 'angle' | 'moving' | 'as'>

// How many of each kind a round plays, whatever the building offers; tentacles are fixed, so all of them stand.
export const DREAD_MONSTERS: Record<Dread, Record<MonsterKind, number>> = {
  calm: { prowler: 1, madness: 0, tentacle: Number.POSITIVE_INFINITY, mimic: 0 },
  normal: { prowler: 1, madness: 1, tentacle: Number.POSITIVE_INFINITY, mimic: 1 },
  relentless: { prowler: 2, madness: 1, tentacle: Number.POSITIVE_INFINITY, mimic: 2 },
}

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)

// The spawn points ordered from the one farthest from every player to the nearest.
export const farthestFirst = (spawns: MonsterSpawn[], players: Point[]): MonsterSpawn[] => {
  const nearest = (spawn: MonsterSpawn) => (players.length ? Math.min(...players.map((player) => distance(player, spawn))) : 0)
  return [...spawns].sort((a, b) => nearest(b) - nearest(a))
}
