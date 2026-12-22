import { CHANCES, type Chance, noChances, type RoleChances, SPECIAL_ROLES } from '../roles/roles'

export const BOT_DIFFICULTIES = ['easy', 'normal', 'hard'] as const

export type BotDifficulty = (typeof BOT_DIFFICULTIES)[number]

export const DREADS = ['calm', 'normal', 'relentless'] as const

export type Dread = (typeof DREADS)[number]

export interface Settings {
  impostors: number
  killCooldown: number
  poisonSeconds: number
  sprinterBoost: number
  taskCount: number
  discussionSeconds: number
  votingSeconds: number
  confirmEjects: boolean
  collapsibleMeeting: boolean
  visualTasks: boolean
  surveillance: boolean
  cameraSightLimit: boolean
  cameraTrueColours: boolean
  communicationsSabotage: boolean
  doorsSabotage: boolean
  hostMigration: boolean
  botDifficulty: BotDifficulty
  dread: Dread
  roles: RoleChances
  loversChance: Chance
}

export const DEFAULT_SETTINGS: Settings = {
  impostors: 1,
  killCooldown: 30,
  poisonSeconds: 20,
  sprinterBoost: 20,
  taskCount: 4,
  discussionSeconds: 15,
  votingSeconds: 120,
  confirmEjects: true,
  collapsibleMeeting: false,
  visualTasks: false,
  surveillance: false,
  cameraSightLimit: true,
  cameraTrueColours: false,
  communicationsSabotage: false,
  doorsSabotage: false,
  hostMigration: false,
  botDifficulty: 'normal',
  dread: 'normal',
  roles: noChances(),
  loversChance: 0,
}

export const SETTING_CHOICES = {
  impostors: [1, 2],
  killCooldown: [10, 20, 30, 45, 60],
  poisonSeconds: [5, 10, 15, 20],
  sprinterBoost: [10, 15, 20, 25],
  taskCount: [2, 3, 4, 5, 6],
  discussionSeconds: [0, 15, 30, 60],
  votingSeconds: [30, 60, 120, 180],
}

const isChance = (value: unknown): value is Chance => CHANCES.some((chance) => chance === value)

export const sanitize = (settings: Settings, changes: Partial<Settings>): Settings => {
  const next = { ...settings }
  for (const key of Object.keys(SETTING_CHOICES) as (keyof typeof SETTING_CHOICES)[]) {
    const value = changes[key]
    if (value !== undefined && SETTING_CHOICES[key].includes(value)) next[key] = value
  }
  if (typeof changes.confirmEjects === 'boolean') next.confirmEjects = changes.confirmEjects
  if (typeof changes.collapsibleMeeting === 'boolean') next.collapsibleMeeting = changes.collapsibleMeeting
  if (typeof changes.surveillance === 'boolean') next.surveillance = changes.surveillance
  if (typeof changes.cameraSightLimit === 'boolean') next.cameraSightLimit = changes.cameraSightLimit
  if (typeof changes.cameraTrueColours === 'boolean') next.cameraTrueColours = changes.cameraTrueColours
  if (typeof changes.visualTasks === 'boolean') next.visualTasks = changes.visualTasks
  if (typeof changes.communicationsSabotage === 'boolean') next.communicationsSabotage = changes.communicationsSabotage
  if (typeof changes.doorsSabotage === 'boolean') next.doorsSabotage = changes.doorsSabotage
  if (typeof changes.hostMigration === 'boolean') next.hostMigration = changes.hostMigration
  if (isChance(changes.loversChance)) next.loversChance = changes.loversChance
  if (changes.roles && typeof changes.roles === 'object') {
    next.roles = { ...settings.roles }
    SPECIAL_ROLES.forEach((role) => {
      const chance = (changes.roles as Partial<RoleChances>)[role]
      if (isChance(chance)) next.roles[role] = chance
    })
  }
  if (BOT_DIFFICULTIES.some((level) => level === changes.botDifficulty)) next.botDifficulty = changes.botDifficulty!
  if (DREADS.some((level) => level === changes.dread)) next.dread = changes.dread!
  return next
}
