import type { Code } from './codes'
import type { RealSettings } from './settings'

export const REAL_LIFE = 'real'

export type RealPhase = 'lobby' | 'playing' | 'ended'

export type RealAction =
  | { kind: 'rename'; name: string }
  // The text of a code of the boards, empty for any other code.
  | { kind: 'scan'; text: string }

export type ScanAnswer =
  // The same for every scan that does nothing, whatever the cause.
  | { kind: 'nothing' }
  // A code shown in the lobby, that has no use there.
  | { kind: 'code'; code: Code }

export interface ScanView {
  id: number
  answer: ScanAnswer
}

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
  // The answer to the player's last scan.
  scan: ScanView | null
}

export interface RealSave {
  mode: typeof REAL_LIFE
  state: unknown
}

// A game without a mode is a 3D game, whatever version made it.
const isReal = (value: unknown): boolean => typeof value === 'object' && value !== null && 'mode' in value && value.mode === REAL_LIFE

export const isRealSnapshot = (snapshot: unknown): snapshot is RealSnapshot => isReal(snapshot)

export const isRealSave = (save: unknown): save is RealSave => isReal(save)
