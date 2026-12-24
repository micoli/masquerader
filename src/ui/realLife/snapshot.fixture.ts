import { COLORS } from '../../shared/core/identity'
import { STATION_IDS } from '../../shared/realLife/codes'
import { DEFAULT_REAL_SETTINGS } from '../../shared/realLife/settings'
import type { Survey } from '../../shared/realLife/survey'
import type { OwnView, RealPlayerInfo, RealSnapshot } from '../../shared/realLife/types'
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
  surveyor: 'p0',
  survey: SURVEY,
  blockers: [],
  warnings: ['crowded'],
  mechanics: { boiler: true, communications: false },
  scan: null,
  ...overrides,
})

export const crewmate: OwnView = { role: 'crewmate', special: null, lover: null, partners: [], killCooldown: null }

export const impostor: OwnView = { role: 'impostor', special: 'poisoner', lover: 'p2', partners: ['p5'], killCooldown: 7 }

export const idleScan: Scan = { status: 'idle', send: () => {}, dismiss: () => {} }

export const realControls = { start: () => {}, backToLobby: () => {}, configure: () => {}, remove: () => {}, nameSurveyor: () => {} }
