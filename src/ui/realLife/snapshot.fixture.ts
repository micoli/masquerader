import { COLORS } from '../../shared/core/identity'
import { randomOutfit } from '../../shared/core/outfit'
import { STATION_IDS } from '../../shared/realLife/codes'
import { DEFAULT_REAL_SETTINGS } from '../../shared/realLife/settings'
import type { Survey } from '../../shared/realLife/survey'
import type { OwnView, RealMeetingView, RealPlayerInfo, RealSnapshot, RealTaskView } from '../../shared/realLife/types'
import { RoundRecord } from '../../shared/rules/roundRecord'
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
  outcome: null,
  progress: 0.4,
  sabotage: null,
  surveyor: 'p0',
  survey: SURVEY,
  blockers: [],
  warnings: ['crowded'],
  mechanics: { boiler: true, communications: false },
  meetingPoint: 'Living room',
  scan: null,
  pause: null,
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
  rings: false,
  poison: null,
  special: null,
  lover: null,
  partners: [],
  killCooldown: null,
  tasks: TASKS,
  jammed: false,
  sabotage: null,
  power: null,
  notes: [],
}

export const impostor: OwnView = {
  role: 'impostor',
  fate: 'alive',
  rings: false,
  poison: null,
  special: 'poisoner',
  lover: 'p2',
  partners: ['p5'],
  killCooldown: 7,
  tasks: TASKS,
  jammed: false,
  sabotage: { ready: ['boiler', 'communications'], cooldown: 0 },
  power: null,
  notes: [],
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

export const realControls = {
  pause: () => {},
  resume: () => {},
  start: () => {},
  backToLobby: () => {},
  configure: () => {},
  remove: () => {},
  nameSurveyor: () => {},
}

const summarized = (): NonNullable<RealSnapshot['outcome']>['summary'] => {
  const record = new RoundRecord(
    ROSTER.map(({ id, name, color }, index) => ({
      id,
      name,
      color,
      outfit: randomOutfit('historical', () => 0.5),
      bot: false,
      role: index === 4 ? 'impostor' : 'crewmate',
      special: index === 0 ? 'fortuneTeller' : null,
      lover: null,
      steps: 3,
      points: 8,
    })),
  )
  record.tick(420)
  for (let step = 0; step < 3; step++) record.stepDone('p0', 2)
  record.kill('p4', 'p1')
  record.votes({ p0: 'p4', p2: 'p4', p3: null }, () => 'impostor')
  record.eject('p4')
  return record.summarize('ejection', 0.4, 'crewmate')
}

export const OUTCOME: NonNullable<RealSnapshot['outcome']> = { winner: 'crewmate', summary: summarized() }
