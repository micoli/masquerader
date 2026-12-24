import type { Role, TaskKind } from '../core/types'
import type { SpecialRole } from '../roles/roles'
import type { Code } from './codes'
import type { RealSettings } from './settings'
import type { Mechanics, Survey, SurveyedStation, SurveyIssue, SurveyWarning } from './survey'

export const REAL_LIFE = 'real'

// The roles are read during the reveal, then everyone walks away during the scatter.
export type RealPhase = 'lobby' | 'reveal' | 'scatter' | 'playing' | 'ended'

export type RealAction =
  | { kind: 'rename'; name: string }
  // The text of a code of the boards, empty for any other code.
  | { kind: 'scan'; text: string }
  // The station window on the screen was played to its end, or left.
  | { kind: 'completeTask'; id: string }
  | { kind: 'closeTask' }
  // From the surveyor: what a station code stands for, null to take it out of the survey.
  | { kind: 'survey'; station: string; entry: SurveyedStation | null }

export type ScanAnswer =
  // The same for every scan that does nothing, whatever the cause.
  | { kind: 'nothing' }
  // The code opened a station window.
  | { kind: 'opened' }
  // A code shown in the lobby, that has no use there.
  | { kind: 'code'; code: Code }
  // The badge now bound to the player, or the one that someone else wears.
  | { kind: 'badge'; number: number; taken: boolean }

export interface ScanView {
  id: number
  answer: ScanAnswer
}

export type StartBlocker = SurveyIssue | 'players' | 'badges'

export interface RealPlayerInfo {
  id: string
  name: string
  color: string
  connected: boolean
  waiting: boolean
  // The number printed on the badge they wear.
  badge: number | null
}

export interface RealTaskView {
  id: string
  kind: TaskKind
  step: number
  steps: number
  // Where the next step is; null once the task is done.
  station: string | null
  room: string | null
}

// The station window open on the phone.
export interface OpenTask {
  id: string
  kind: TaskKind
  step: number
  practice: boolean
}

// What only the player may know of themself.
export interface OwnView {
  role: Role
  special: SpecialRole | null
  lover: string | null
  partners: string[]
  // Seconds before a kill, for an impostor only.
  killCooldown: number | null
  tasks: RealTaskView[]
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
  // Seconds left in the phase, when it has an end.
  seconds: number | null
  // Null outside a round and for whoever waits for the next one.
  own: OwnView | null
  open: OpenTask | null
  // Of the whole crew, from 0 to 1.
  progress: number
  // Whose phone may change the survey.
  surveyor: string | null
  // Only in the lobby, where it can change.
  survey: Survey | null
  // What keeps the host from starting a round, and what may only spoil it.
  blockers: StartBlocker[]
  warnings: SurveyWarning[]
  mechanics: Mechanics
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
