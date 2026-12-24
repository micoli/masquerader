import { COLORS } from '../../shared/core/identity'
import { STATION_IDS } from '../../shared/realLife/codes'
import { DEFAULT_REAL_SETTINGS } from '../../shared/realLife/settings'
import type { Survey } from '../../shared/realLife/survey'
import type { OwnView, RealMeetingView, RealPlayerInfo, RealSnapshot, RealTaskView } from '../../shared/realLife/types'
import type { Scan } from './useScan'

const [first, second, third, fourth] = STATION_IDS
const [emergency, boilerA, boilerB] = STATION_IDS.slice(-4)

export const SURVEY: Survey = {
  [first!]: { room: 'Kitchen', use: 'task', task: 'wires' },
  [second!]: { room: 'Kitchen', use: 'task', task: 'levers' },
  [third!]: { room: 'Attic', use: 'task', task: 'laser' },
  [fourth!]: { room: 'Garage', use: 'task', task: 'keypad' },
  [emergency!]: { room: 'Living room', use: 'emergency' },
  [boilerA!]: { room: 'Cellar', use: 'boilerA' },
  [boilerB!]: { room: 'Attic', use: 'boilerB' },
}

const NAMES = ['Alice', 'Bruno', 'Chloé', 'David', 'Emma', 'Farid']

const ROSTER: RealPlayerInfo[] = NAMES.map((name, index) => ({
  id: `p${index}`,
  name,
  color: COLORS[index]!,
  connected: index !== 3,
  waiting: false,
  dead: false,
  badge: index === 4 ? null : index + 1,
}))

export const realSnapshot = (overrides: Partial<RealSnapshot> = {}): RealSnapshot => ({
  mode: 'real',
  phase: 'lobby',
  selfId: 'p0',
  host: 'p0',
  successor: 'p1',
  settings: DEFAULT_REAL_SETTINGS,
  roster: ROSTER,
  seconds: null,
  own: null,
  open: null,
  found: null,
  call: null,
  meeting: null,
  progress: 0.4,
  surveyor: 'p0',
  survey: SURVEY,
  blockers: [],
  warnings: ['crowded'],
  mechanics: { boiler: true, communications: false },
  scan: null,
  ...overrides,
})

const TASKS: RealTaskView[] = [
  { id: 'task-0', kind: 'wires', step: 1, steps: 1, station: null, room: null },
  { id: 'task-1', kind: 'levers', step: 0, steps: 1, station: second!, room: 'Kitchen' },
  { id: 'task-2', kind: 'delivery', step: 1, steps: 2, station: fourth!, room: 'Garage' },
]

export const crewmate: OwnView = {
  role: 'crewmate',
  fate: 'alive',
  special: null,
  lover: null,
  partners: [],
  killCooldown: null,
  tasks: TASKS,
}

export const impostor: OwnView = {
  role: 'impostor',
  fate: 'alive',
  special: 'poisoner',
  lover: 'p2',
  partners: ['p5'],
  killCooldown: 7,
  tasks: TASKS,
}

export const meeting = (overrides: Partial<RealMeetingView> = {}): RealMeetingView => ({
  caller: 'p1',
  body: 'p2',
  stage: 'voting',
  seconds: 42,
  skip: { count: 1, total: 5, own: false },
  voted: ['p1'],
  ownVote: undefined,
  muted: [],
  result: null,
  ...overrides,
})

export const idleScan: Scan = { status: 'idle', send: () => {}, dismiss: () => {} }

export const realControls = { start: () => {}, backToLobby: () => {}, configure: () => {}, remove: () => {}, nameSurveyor: () => {} }
