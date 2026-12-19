import { BOT_NAMES, COLORS } from '../../shared/core/identity'
import { DEFAULT_SETTINGS } from '../../shared/core/settings'
import type { Snapshot } from '../../shared/core/types'
import { player, SELF } from './players'

const ROSTER = [player(SELF, 'P1', COLORS[8]), ...BOT_NAMES.slice(0, 6).map((name, i) => player(`bot-${i + 1}`, name, COLORS[i]))]

export const snapshotOf = (overrides: Partial<Snapshot> = {}): Snapshot => ({
  phase: 'playing',
  building: 'manor',
  buildingVote: null,
  selfId: SELF,
  successor: null,
  settings: DEFAULT_SETTINGS,
  roster: ROSTER,
  identityChanges: [],
  players: [],
  bodies: [],
  role: 'crewmate',
  special: null,
  lover: null,
  notebook: [],
  trail: [],
  disruptions: 0,
  alive: true,
  spectating: false,
  partners: [],
  actions: {
    kill: null,
    killCooldown: 0,
    report: false,
    emergency: false,
    use: null,
    repair: false,
    vent: false,
    sabotage: false,
    sabotageCooldown: 0,
    doors: false,
    doorsCooldown: 0,
    power: null,
  },
  tasks: [],
  progress: 0.4,
  sight: 0,
  sabotage: null,
  doors: null,
  vent: null,
  meeting: null,
  winner: null,
  roles: null,
  specials: null,
  summary: null,
  ...overrides,
})
