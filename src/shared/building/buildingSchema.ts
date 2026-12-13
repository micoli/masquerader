import type { SabotageKind, TaskKind } from '../core/types'
import type { Rect } from './furnish'

export const WALL_SKINS = ['plaster', 'stone', 'brick', 'hedge', 'wood', 'hull'] as const

export type WallSkin = (typeof WALL_SKINS)[number]

export interface PlaceJson {
  room: string
  right?: boolean
  bottom?: boolean
}

export type FurnishingJson =
  | { kind: 'furniture'; model: string; x: number; y: number; turn?: number; width?: number; height?: number }
  | { kind: 'ornament'; model: string; x: number; y: number; turn?: number; lift?: number }

export interface BuildingJson {
  id: string
  width: number
  height: number
  rooms: Record<string, Rect>
  corridors: Rect[]
  spawnRoom: string
  wallSkin: WallSkin
  icon: string
  templates: { kind: TaskKind; stations: PlaceJson[] }[]
  passages: PlaceJson[][]
  sabotage: Record<Exclude<SabotageKind, 'communications'>, PlaceJson[]> & { communications?: PlaceJson[] }
  furnishings: FurnishingJson[]
}
