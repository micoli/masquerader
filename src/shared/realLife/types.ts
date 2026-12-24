import type { RealSettings } from './settings'

export const REAL_LIFE = 'real'

export type RealPhase = 'lobby' | 'playing' | 'ended'

export type RealAction = { kind: 'rename'; name: string }

export interface RealPlayerInfo {
  id: string
  name: string
  color: string
  connected: boolean
  waiting: boolean
}

// What one phone knows of a real-life game.
export interface RealSnapshot {
  mode: typeof REAL_LIFE
  phase: RealPhase
  selfId: string
  // The player whose device holds the game.
  host: string
  successor: string | null
  settings: RealSettings
  roster: RealPlayerInfo[]
}

export interface RealSave {
  mode: typeof REAL_LIFE
  state: unknown
}

// A game without a mode is a 3D game, whatever version made it.
const isReal = (value: unknown): boolean => typeof value === 'object' && value !== null && 'mode' in value && value.mode === REAL_LIFE

export const isRealSnapshot = (snapshot: unknown): snapshot is RealSnapshot => isReal(snapshot)

export const isRealSave = (save: unknown): save is RealSave => isReal(save)
