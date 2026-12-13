import type { Place } from '../building/places'
import type { Outfit } from './outfit'
import type { Settings } from './settings'

export type Point = { x: number; y: number }
export type Phase = 'lobby' | 'playing' | 'meeting' | 'ended'
export type Role = 'crewmate' | 'impostor'
export type VictoryCause = 'tasks' | 'ejection' | 'desertion' | 'parity' | 'boiler'
export type Fate = 'survived' | 'killed' | 'ejected' | 'deserted'
export type ScoreLine = 'tasks' | 'votes' | 'reports' | 'exposures' | 'kills' | 'sabotages' | 'vents' | 'victory'
export type ScoreLines = Partial<Record<ScoreLine, number>>
export type Title = 'worker' | 'detective' | 'witness' | 'reporter' | 'survivor' | 'marathon' | 'camper' | 'serialKiller' | 'saboteur'

export type Action =
  | { kind: 'kill' }
  | { kind: 'report' }
  | { kind: 'completeTask'; id: string }
  | { kind: 'work'; id: string | null }
  | { kind: 'sabotage'; target: SabotageKind }
  | { kind: 'closeDoors'; room: string }
  | { kind: 'repair' }
  | { kind: 'vent' }
  | { kind: 'crawl'; to: number }
  | { kind: 'emergency' }
  | { kind: 'vote'; target: string | null }
  | { kind: 'chat'; text: string }
  | { kind: 'remark'; remark: Remark; about: string | null; spot?: Spot }
  | { kind: 'proposeBuilding'; id: string }
  | { kind: 'voteBuilding'; agree: boolean }
  | { kind: 'practiceRole'; impostor: boolean }
  | { kind: 'voice'; enabled: boolean }
  | { kind: 'dress'; outfit: Outfit; color: string | null }
  | { kind: 'rename'; name: string }

export type TaskKind =
  | 'wires'
  | 'swipe'
  | 'keypad'
  | 'targets'
  | 'transfer'
  | 'delivery'
  | 'mice'
  | 'cups'
  | 'piano'
  | 'champagne'
  | 'masks'
  | 'candelabra'
  | 'oscilloscope'
  | 'books'
  | 'laser'
  | 'rings'
  | 'morse'
  | 'vials'
  | 'codex'
  | 'robot'
  | 'levers'

export interface TaskView {
  id: string
  kind: TaskKind
  step: number
  steps: number
  station: Place | null
}

export type SabotageKind = 'lights' | 'boiler' | 'communications'

export interface DoorsView {
  room: string
  seconds: number
}

export interface SabotageView {
  kind: SabotageKind
  seconds: number | null
  stations: Place[]
}

export interface VentView {
  inside: boolean
  exits: (Place & { id: number })[]
}

export interface PlayerInfo {
  id: string
  name: string
  color: string
  outfit: Outfit
  bot: boolean
  connected: boolean
  waiting: boolean
  dead: boolean
}

export interface PlayerState {
  id: string
  x: number
  y: number
  angle: number
  moving: boolean
  ghost: boolean
  vented: boolean
  performing?: Performance
}

// A visual task someone can be seen working on.
export interface Performance {
  kind: TaskKind
  station: Place
}

export interface Body extends Point {
  id: string
}

export type Remark = 'sawKill' | 'sawVent' | 'nearBody' | 'suspect' | 'noIdea' | 'alibi' | 'contradiction'

// A room, or a corridor named after the rooms it links.
export type Spot = { room: string } | { between: string[] }

export interface RemarkEntry {
  remark: Remark
  about: string | null
  spot?: Spot
}

export type ChatEntry = { from: string } & ({ text: string } | RemarkEntry)

export type ChatLine = ChatEntry & { ghost?: true }

export type Stage = 'discussion' | 'voting' | 'result'

export interface VoteResult {
  votes: Record<string, string | null>
  ejected: string | null
  role: Role | null
}

export interface MeetingView {
  caller: string
  body: string | null
  stage: Stage
  seconds: number
  voted: string[]
  ownVote: string | null | undefined
  chat: ChatLine[]
  remarksAbout: Record<string, Partial<Record<Remark, number>>>
  said: RemarkEntry[]
  result: VoteResult | null
}

export interface BuildingVoteView {
  building: string
  proposer: string
  seconds: number
  agree: number
  against: number
  ownVote: boolean | null
}

export interface Actions {
  kill: string | null
  killCooldown: number
  report: boolean
  emergency: boolean
  use: string | null
  repair: boolean
  vent: boolean
  sabotage: boolean
  sabotageCooldown: number
  doors: boolean
  doorsCooldown: number
}

export interface PlayerSummary {
  id: string
  name: string
  color: string
  outfit: Outfit
  bot: boolean
  role: Role
  fate: Fate
  killer: string | null
  survival: number
  distance: number
  steps: number
  totalSteps: number
  // Final points: the sum of the lines.
  score: number
  scoreLines: ScoreLines
  reports: number
  kills: number
  sabotages: number
  vents: number
  meetings: number
  votes: number
  skips: number
  rightVotes: number
  falseAlibis: number
  rightContradictions: number
  remarks: number
  trueRemarks: number
  // Average seconds between the start of a meeting and a checkable remark; null without any.
  remarkDelay: number | null
  titles: Title[]
}

export interface RoundSummary {
  cause: VictoryCause
  duration: number
  progress: number
  players: PlayerSummary[]
}

export interface Snapshot {
  phase: Phase
  building: string
  buildingVote: BuildingVoteView | null
  selfId: string
  successor: string | null
  settings: Settings
  roster: PlayerInfo[]
  players: PlayerState[]
  bodies: Body[]
  role: Role | null
  alive: boolean
  spectating: boolean
  partners: string[]
  actions: Actions
  tasks: TaskView[]
  progress: number
  sight: number
  sabotage: SabotageView | null
  doors: DoorsView | null
  vent: VentView | null
  meeting: MeetingView | null
  winner: Role | null
  roles: Record<string, Role> | null
  summary: RoundSummary | null
}
