import type { MeetingView, Note, PowerView, Role, RoundSummary, TaskKind, Winner } from '../core/types'
import type { SpecialRole } from '../roles/roles'
import type { Code } from './codes'
import type { RealSettings } from './settings'
import type { Mechanics, Survey, SurveyedStation, SurveyIssue, SurveyWarning } from './survey'

export const REAL_LIFE = 'real'

// The roles are read during the reveal, then everyone walks away during the scatter.
export type RealPhase = 'lobby' | 'reveal' | 'scatter' | 'playing' | 'gathering' | 'meeting' | 'ended'

// The sabotages of a real house, whose repair codes must be surveyed.
export type RealSabotage = 'boiler' | 'communications'

export type RealAction =
  | { kind: 'rename'; name: string }
  // The text of a code of the boards, empty for any other code.
  | { kind: 'scan'; text: string }
  // The station window on the screen was played to its end, or left.
  | { kind: 'completeTask'; id: string }
  | { kind: 'closeTask' }
  // About the dead player just found.
  | { kind: 'report' }
  | { kind: 'leaveBody' }
  | { kind: 'sabotage'; sabotage: RealSabotage }
  // Freezes the round for everyone, until the host resumes it.
  | { kind: 'pause' }
  // The next scan of a badge uses the power, or no longer does.
  | { kind: 'arm' }
  // A power whose target is picked from a list.
  | { kind: 'power'; target: string }
  // From a gambler: who will be ejected, or null for nobody.
  | { kind: 'bet'; target: string | null }
  // At the meeting point.
  | { kind: 'arrive' }
  | { kind: 'skipDiscussion' }
  // For a player, or null to skip.
  | { kind: 'vote'; target: string | null }
  // From the surveyor: what a station code stands for, null to take it out of the survey.
  | { kind: 'survey'; station: string; entry: SurveyedStation | null }

export type ScanAnswer =
  // The same for every scan that does nothing, whatever the cause.
  | { kind: 'nothing' }
  // The badge of a dead player nobody has reported yet.
  | { kind: 'body' }
  | { kind: 'killed' }
  | { kind: 'poisoned' }
  // An armed power was used on the wearer of the badge.
  | { kind: 'used' }
  // One code of the boiler is done, which takes two players.
  | { kind: 'repairing' }
  | { kind: 'repaired' }
  // The emergency button called everyone.
  | { kind: 'rang' }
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
  // Known to all: a death that no meeting has announced yet is only known to the victim.
  dead: boolean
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

// A victim stays where they fell until a meeting announces their death, then is a ghost.
export type Fate = 'alive' | 'fallen' | 'ghost'

export interface MeetingCall {
  caller: string
  // The dead player who was found, null for the emergency button.
  body: string | null
  // Who says they are there, among those who are waited for.
  arrived: number
  expected: number
  here: boolean
}

export interface RepairCode {
  use: 'boilerA' | 'boilerB' | 'communications'
  room: string
  scanned: boolean
}

export interface SabotageView {
  kind: RealSabotage
  // Before the explosion of the boiler.
  seconds: number | null
  codes: RepairCode[]
}

export type RealMeetingView = Omit<MeetingView, 'chat' | 'remarksAbout' | 'said'>

export interface RealPowerView extends Pick<PowerView, 'ready' | 'cooldown' | 'wait' | 'tally'> {
  // Armed first, then used by a scan; otherwise the target is picked from a list.
  byScan: boolean
  armed: boolean
}

// What only the player may know of themself.
export interface OwnView {
  role: Role
  special: SpecialRole | null
  fate: Fate
  // Whether the phone rings for this death.
  rings: boolean
  // Seconds left to a poisoned player.
  poison: number | null
  lover: string | null
  partners: string[]
  // Seconds before a kill, for an impostor only.
  killCooldown: number | null
  // Empty while the communications are down.
  tasks: RealTaskView[]
  jammed: boolean
  // For an impostor: what can be sabotaged now, and the seconds to wait.
  sabotage: { ready: RealSabotage[]; cooldown: number } | null
  power: RealPowerView | null
  notes: Note[]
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
  // The dead player whose badge was just scanned, to be reported or not.
  found: string | null
  // Why everyone is called to the meeting point, and where it is.
  call: MeetingCall | null
  meeting: RealMeetingView | null
  // Everything is told once the round is over.
  outcome: { winner: Winner; summary: RoundSummary } | null
  // Of the whole crew, from 0 to 1.
  progress: number
  sabotage: SabotageView | null
  // Whose phone may change the survey.
  surveyor: string | null
  // Only in the lobby, where it can change.
  survey: Survey | null
  // What keeps the host from starting a round, and what may only spoil it.
  blockers: StartBlocker[]
  warnings: SurveyWarning[]
  mechanics: Mechanics
  // The room of the emergency button, null until it is surveyed.
  meetingPoint: string | null
  // The answer to the player's last scan.
  scan: ScanView | null
  // Who froze the round, null for a host without a place.
  pause: { by: string | null } | null
}

export interface RealSave {
  mode: typeof REAL_LIFE
  state: unknown
}

// A game without a mode is a 3D game, whatever version made it.
const isReal = (value: unknown): boolean => typeof value === 'object' && value !== null && 'mode' in value && value.mode === REAL_LIFE

export const isRealSnapshot = (snapshot: unknown): snapshot is RealSnapshot => isReal(snapshot)

export const isRealSave = (save: unknown): save is RealSave => isReal(save)
