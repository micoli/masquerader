import type { Rect } from './furnish'
import type { SabotageKind, TaskKind } from '../core/types'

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
  templates: { kind: TaskKind; stations: PlaceJson[] }[]
  passages: PlaceJson[][]
  sabotage: Record<SabotageKind, PlaceJson[]>
  furnishings: FurnishingJson[]
}
