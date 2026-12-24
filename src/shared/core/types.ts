import type { Place } from '../building/places'
import type { MonsterView } from '../monsters/monsters'
import type { Aim, SpecialRole } from '../roles/roles'
import type { Outfit, Wardrobe } from './outfit'
import type { Settings } from './settings'

export type Point = { x: number; y: number }
export type Phase = 'lobby' | 'playing' | 'meeting' | 'ended'
export type Role = 'crewmate' | 'impostor'
// A neutral wins alone, ending the round only for the jester.
export type Winner = Role | 'jester' | 'nobody'
export type VictoryCause = 'tasks' | 'ejection' | 'desertion' | 'parity' | 'boiler' | 'jester' | 'awakening'
export type Fate = 'survived' | 'killed' | 'ejected' | 'deserted' | 'heartbroken'
// What a player can try out in the lobby: a special role, or a plain impostor.
export type PracticeRole = SpecialRole | 'impostor' | null
export type ScoreLine = 'tasks' | 'votes' | 'reports' | 'exposures' | 'kills' | 'sabotages' | 'vents' | 'seals' | 'cures' | 'victory'
export type ScoreLines = Partial<Record<ScoreLine, number>>
export type Title =
  | 'worker'
  | 'detective'
  | 'witness'
  | 'reporter'
  | 'survivor'
  | 'marathon'
  | 'camper'
  | 'serialKiller'
  | 'saboteur'
  | 'sealKeeper'
  | 'oracle'

export type Action =
  | { kind: 'kill' }
  | { kind: 'report' }
  | { kind: 'completeTask'; id: string }
  | { kind: 'work'; id: string | null }
  | { kind: 'sabotage'; target: SabotageKind }
  | { kind: 'closeDoors'; room: string }
  | { kind: 'repair' }
  | { kind: 'seal' }
  | { kind: 'pulse' }
  | { kind: 'free'; on: boolean }
  | { kind: 'vent' }
  | { kind: 'watch'; camera: number | null }
  | { kind: 'crawl'; to: number }
  | { kind: 'follow'; target: string | null }
  // Without a target, the prediction is withdrawn; null predicts that nobody is ejected.
  | { kind: 'predict'; about: 'victim' | 'ejected'; target?: string | null }
  | { kind: 'emergency' }
  | { kind: 'vote'; target: string | null }
  | { kind: 'skipDiscussion' }
  | { kind: 'chat'; text: string }
  | { kind: 'remark'; remark: Remark; about: string | null; spot?: Spot }
  | { kind: 'proposeBuilding'; id: string }
  | { kind: 'voteBuilding'; agree: boolean }
  | { kind: 'practiceRole'; role: PracticeRole }
  | { kind: 'power'; target?: string | null; about?: string | null; room?: string }
  | { kind: 'bet'; target: string | null }
  | { kind: 'voice'; enabled: boolean }
  | { kind: 'dress'; wardrobe: Wardrobe; color: string | null }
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
  // Cells whose door was melted open.
  melted?: number[]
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

// What it takes to write a player's name.
export type Tagged = Pick<PlayerInfo, 'id' | 'name' | 'color' | 'dead' | 'waiting'>

export interface PlayerState {
  id: string
  x: number
  y: number
  angle: number
  moving: boolean
  ghost: boolean
  vented: boolean
  performing?: Performance
  // The symptoms others can see on a sick player.
  glow?: true
  // Held by a tentacle.
  held?: true
  cocoon?: true
  // The player whose colour and outfit this one wears.
  disguise?: string
}

// A visual task someone can be seen working on.
export interface Performance {
  kind: TaskKind
  station: Place
}

export interface Body extends Point {
  id: string
}

export type Remark = 'looksSick' | 'sawKill' | 'sawVent' | 'nearBody' | 'suspect' | 'doubt' | 'noIdea' | 'alibi' | 'contradiction'

// A room, or a corridor named after the rooms it links.
export type Spot = { room: string } | { between: string[] }

export interface RemarkEntry {
  remark: Remark
  about: string | null
  spot?: Spot
}

export type ChatEntry = { from: string } & ({ text: string } | RemarkEntry)

export type ChatLine = ChatEntry & { ghost?: true }

// A missing field is not predicted; nobody being ejected is null.
export interface Prediction {
  victim?: string
  ejected?: string | null
}

export interface GhostChatView {
  // Messages written since the start of the round, those no longer kept included.
  total: number
  lines: ChatLine[]
}

// Announced to everybody when a player changes name or outfit during a round; never carries a colour.
export interface IdentityChange {
  id: number
  kind: 'name' | 'outfit'
  from: string
  to: string
}

export type Stage = 'discussion' | 'voting' | 'result'

export interface VoteResult {
  votes: Record<string, string | null>
  ejected: string | null
  role: Role | null
  // Set when a penitent is ejected: the impostor who voted for them first, if any.
  penitence?: { impostor: string | null }
}

export interface MeetingView {
  caller: string
  body: string | null
  stage: Stage
  seconds: number
  // Humans asking to end the discussion early, out of the humans able to.
  skip: { count: number; total: number; own: boolean }
  voted: string[]
  ownVote: string | null | undefined
  chat: ChatLine[]
  remarksAbout: Record<string, Partial<Record<Remark, number>>>
  said: RemarkEntry[]
  // Players who can only vote this time.
  muted: string[]
  // Every vote as it is cast, for the archivist only.
  ballots?: Record<string, string | null>
  // The gambler's own bet: undefined before betting, null for nobody.
  bet?: string | null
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

export interface PowerView {
  aim: Aim
  // Usable right now, with a target when one is needed.
  ready: boolean
  cooldown: number
  // Why a spent power is unavailable.
  wait: 'meeting' | 'round' | null
  target: string | null
  // Seconds left of what the power is doing, or of the hold that repairs the boiler.
  active: number | null
  // Right bets of the gambler.
  tally: number | null
}

// What a player's notebook keeps of the results of their power.
export type Note =
  | { kind: 'fortune'; a: string; b: string; same: boolean; sick?: boolean }
  | { kind: 'register'; rooms: { room: string; players: string[] }[] }
  | { kind: 'door'; room: string; player: string; enter: boolean; at: number }
  | { kind: 'warning'; victim: string }
  | { kind: 'blackmail'; target: string }

export interface Actions {
  kill: string | null
  killCooldown: number
  report: boolean
  emergency: boolean
  use: string | null
  repair: boolean
  // Near an elder sign that is ready.
  seal: boolean
  // A seized player within reach, who can be freed by holding the action.
  free: string | null
  // Near an ultrasonic beacon that is ready.
  pulse: boolean
  vent: boolean
  // At a screen, able to watch the cameras.
  screen: boolean
  sabotage: boolean
  sabotageCooldown: number
  doors: boolean
  doorsCooldown: number
  power: PowerView | null
}

export interface PlayerSummary {
  id: string
  name: string
  color: string
  outfit: Outfit
  bot: boolean
  role: Role
  special: SpecialRole | null
  lover: string | null
  uses: number
  seals: number
  cures: number
  won: boolean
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
  rightPredictions: number
  titles: Title[]
}

export interface RoundSummary {
  cause: VictoryCause
  duration: number
  progress: number
  players: PlayerSummary[]
}

// What the watched camera sees, kept apart from what the watcher sees themself.
export interface SurveillanceView {
  camera: number
  // How far the camera sees now.
  range: number
  players: PlayerState[]
  bodies: Body[]
  monsters: MonsterView[]
}

export interface Snapshot {
  phase: Phase
  building: string
  buildingVote: BuildingVoteView | null
  selfId: string
  successor: string | null
  settings: Settings
  roster: PlayerInfo[]
  identityChanges: IdentityChange[]
  players: PlayerState[]
  bodies: Body[]
  role: Role | null
  special: SpecialRole | null
  lover: string | null
  notebook: Note[]
  // Where the scented player walked, for the perfumer.
  trail: Point[]
  // Bumped when someone breaks into the player's task.
  disruptions: number
  alive: boolean
  spectating: boolean
  partners: string[]
  actions: Actions
  tasks: TaskView[]
  progress: number
  monsters: MonsterView[]
  // Null when there is no Terror in this round, or when communications hide it from the living.
  terror: number | null
  // What the player feels of their infection: nothing until the symptoms, then sick, then lost for good.
  condition: 'healthy' | 'sick' | 'lost'
  // Held by a tentacle or a cocoon: the player cannot move.
  seized: boolean
  cocooned: boolean
  // The resin a melter left and the stations it corroded.
  resin: Point[]
  corroded: Point[]
  sight: number
  sabotage: SabotageView | null
  doors: DoorsView | null
  vent: VentView | null
  surveillance: SurveillanceView | null
  // The host's time in seconds, which the cameras sweep by.
  clock: number
  // Whether anyone is watching a screen, never who nor which camera.
  watched: number[]
  // Whom a ghost follows, and the place the view and the ears are then at.
  following: string | null
  viewpoint: Point | null
  // By ghost, for ghosts and waiting players only.
  predictions: Record<string, Prediction> | null
  // Between meetings, for ghosts and waiting players only; a meeting shows them the thread in its own chat.
  ghostChat: GhostChatView | null
  meeting: MeetingView | null
  winner: Winner | null
  roles: Record<string, Role> | null
  specials: Record<string, SpecialRole> | null
  summary: RoundSummary | null
}
