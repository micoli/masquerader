import { COLORS } from '../../shared/core/identity'
import { DEFAULT_REAL_SETTINGS } from '../../shared/realLife/settings'
import type { RealPlayerInfo, RealSnapshot } from '../../shared/realLife/types'

const NAMES = ['Alice', 'Bruno', 'Chloé', 'David', 'Emma', 'Farid']

const ROSTER: RealPlayerInfo[] = NAMES.map((name, index) => ({
  id: `p${index}`,
  name,
  color: COLORS[index]!,
  connected: index !== 3,
  waiting: false,
}))

export const realSnapshot = (overrides: Partial<RealSnapshot> = {}): RealSnapshot => ({
  mode: 'real',
  phase: 'lobby',
  selfId: 'p0',
  host: 'p0',
  successor: 'p1',
  settings: DEFAULT_REAL_SETTINGS,
  roster: ROSTER,
  ...overrides,
})

export const realControls = { start: () => {}, backToLobby: () => {}, configure: () => {}, remove: () => {} }
