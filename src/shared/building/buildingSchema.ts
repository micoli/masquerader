import type { SabotageKind, TaskKind } from '../core/types'
import type { Rect } from './furnish'

export const UNIVERSES = ['historical', 'science-fiction', 'horror'] as const

export type Universe = (typeof UNIVERSES)[number]

export const WALL_SKINS = ['plaster', 'stone', 'brick', 'hedge', 'wood', 'hull', 'panel', 'obsidian'] as const

export type WallSkin = (typeof WALL_SKINS)[number]

export const FLOOR_TEXTURES = ['parquet', 'tiles', 'checker', 'stone', 'carpet', 'grass', 'metal', 'grating', 'ritual'] as const

export type FloorTexture = (typeof FLOOR_TEXTURES)[number]

// What each universe offers the building editor; a skin or a texture may serve several universes.
export const SKINS_OF_UNIVERSE: Record<Universe, { walls: WallSkin[]; floors: FloorTexture[] }> = {
  historical: {
    walls: ['plaster', 'stone', 'brick', 'hedge', 'wood', 'hull'],
    floors: ['parquet', 'tiles', 'checker', 'stone', 'carpet', 'grass', 'metal'],
  },
  'science-fiction': { walls: ['panel', 'hull'], floors: ['grating', 'metal'] },
  horror: { walls: ['obsidian', 'stone'], floors: ['ritual', 'stone'] },
}

// Without a floor texture, the floor takes the colours of the building's wall skin; without walls, the walls take that skin.
export interface Skins {
  floor?: FloorTexture
  walls?: WallSkin
}

export interface PolygonJson extends Skins {
  points: [number, number][]
}

export type ShapeJson = (Rect & Skins) | PolygonJson

export interface DoorJson {
  room: string
  from: [number, number]
  to: [number, number]
}

// The cell of a prop, in steps of half a cell, and the way it faces (24ths of a turn, south by default); a player uses it from the cell in front.
// A vent has no direction and stands on its own cell.
export interface PlaceJson {
  x: number
  y: number
  turn?: number
}

// A decoration hung on the outline of a room, like a door: `at` is a point of that outline and `side` the face of the wall it shows on,
// `in` towards the room, `out` away from it.
export interface HangingJson {
  kind: 'hanging'
  model: string
  room: string
  at: [number, number]
  side: 'in' | 'out'
  lift?: number
}

export type FurnishingJson =
  | { kind: 'furniture'; model: string; x: number; y: number; turn?: number; width?: number; height?: number }
  | { kind: 'ornament'; model: string; x: number; y: number; turn?: number; lift?: number }
  | HangingJson

// A camera hangs on the inner face of a room outline at `at`; `turn` is where it aims and `sweep` how far it swings each side, in degrees.
export const CAMERA_SWEEPS = [0, 30, 60, 90]

export interface CameraJson {
  room: string
  at: [number, number]
  turn: number
  sweep: number
  index: number
}

export interface PlayerRange {
  min: number
  max: number
}

export interface BuildingJson {
  id: string
  width: number
  height: number
  rooms: Record<string, ShapeJson>
  corridors: ShapeJson[]
  doors: DoorJson[]
  spawnRoom: string
  universe: Universe
  wallSkin: WallSkin
  icon: string
  // The head counts the building is recommended for; absent means any.
  players?: PlayerRange
  // A disabled building is only offered in development; absent means enabled.
  enabled?: boolean
  templates: { kind: TaskKind; stations: PlaceJson[] }[]
  passages: PlaceJson[][]
  sabotage: Record<Exclude<SabotageKind, 'communications'>, PlaceJson[]> & { communications?: PlaceJson[] }
  // The elder signs of a horror building, one per room.
  elderSigns?: PlaceJson[]
  cameras?: CameraJson[]
  // The screens the cameras are watched at.
  screens?: PlaceJson[]
  // The ultrasonic beacons of a science-fiction building.
  beacons?: PlaceJson[]
  // Where the monsters of a building start: the kind and the cell, in steps of half a cell.
  // The most mimics a round may play; absent means two.
  maxMimics?: number
  monsters?: { kind: 'prowler' | 'madness' | 'tentacle' | 'lurker' | 'melter'; x: number; y: number }[]
  furnishings: FurnishingJson[]
}
