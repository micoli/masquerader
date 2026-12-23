import type { Universe } from '../building/buildingSchema'
import type { Dread } from '../core/settings'
import type { Point } from '../core/types'

export const MONSTER_KINDS = ['prowler', 'madness', 'tentacle', 'mimic', 'lurker', 'melter'] as const

export type MonsterKind = (typeof MONSTER_KINDS)[number]

// The kinds a building places on spawn points; a mimic appears wherever nobody looks.
export const PLACED_KINDS = ['prowler', 'madness', 'tentacle', 'lurker', 'melter'] as const

export type PlacedKind = (typeof PLACED_KINDS)[number]

// The kinds each universe brings to its buildings.
export const UNIVERSE_KINDS: Record<Universe, PlacedKind[]> = {
  historical: [],
  'science-fiction': ['lurker', 'melter'],
  horror: ['prowler', 'madness', 'tentacle'],
}

// A kind that walks, and so goes back to the spawn point farthest from the players after a meeting.
export const MOBILE_KINDS: MonsterKind[] = ['prowler', 'madness', 'lurker', 'melter']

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
  // A lurker out of sight in the ducts, or shaking the grate it is about to leave by.
  duct?: 'hidden' | 'rattle'
  // Seconds left of what an alien is doing: travelling, stunned or waiting to corrode.
  timer?: number
  // Seconds a lurker went without prey, or cells a melter walked since its last resin.
  since?: number
}

export type MonsterView = Pick<Monster, 'id' | 'kind' | 'x' | 'y' | 'angle' | 'moving' | 'as'> & { rattling?: true }

// How many of each kind a round plays, whatever the building offers; tentacles are fixed, so all of them stand.
export const DREAD_MONSTERS: Record<Dread, Record<MonsterKind, number>> = {
  calm: { prowler: 1, madness: 0, tentacle: Number.POSITIVE_INFINITY, mimic: 0, lurker: 1, melter: 0 },
  normal: { prowler: 1, madness: 1, tentacle: Number.POSITIVE_INFINITY, mimic: 1, lurker: 1, melter: 1 },
  relentless: { prowler: 2, madness: 1, tentacle: Number.POSITIVE_INFINITY, mimic: 2, lurker: 1, melter: 1 },
}

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)

// The spawn points ordered from the one farthest from every player to the nearest.
export const farthestFirst = (spawns: MonsterSpawn[], players: Point[]): MonsterSpawn[] => {
  const nearest = (spawn: MonsterSpawn) => (players.length ? Math.min(...players.map((player) => distance(player, spawn))) : 0)
  return [...spawns].sort((a, b) => nearest(b) - nearest(a))
}
