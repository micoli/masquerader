import { SETTING_CHOICES as SHARED_CHOICES } from '../core/settings'
import { CHANCES, type Chance, noChances, type RoleChances, SPECIAL_ROLES } from '../roles/roles'
import { isRealRole } from './realRoles'

export interface RealSettings {
  impostors: number
  killCooldown: number
  poisonSeconds: number
  taskCount: number
  scatterSeconds: number
  discussionSeconds: number
  votingSeconds: number
  confirmEjects: boolean
  boilerSeconds: number
  communicationsSabotage: boolean
  hostMigration: boolean
  roles: RoleChances
  loversChance: Chance
}

export const DEFAULT_REAL_SETTINGS: RealSettings = {
  impostors: 1,
  killCooldown: 30,
  poisonSeconds: 20,
  taskCount: 4,
  scatterSeconds: 30,
  discussionSeconds: 60,
  votingSeconds: 120,
  confirmEjects: true,
  boilerSeconds: 90,
  communicationsSabotage: false,
  hostMigration: true,
  roles: noChances(),
  loversChance: 0,
}

export const REAL_SETTING_CHOICES = {
  impostors: SHARED_CHOICES.impostors,
  killCooldown: SHARED_CHOICES.killCooldown,
  poisonSeconds: SHARED_CHOICES.poisonSeconds,
  taskCount: SHARED_CHOICES.taskCount,
  scatterSeconds: [15, 30, 60],
  discussionSeconds: SHARED_CHOICES.discussionSeconds,
  votingSeconds: SHARED_CHOICES.votingSeconds,
  boilerSeconds: [60, 90, 120, 180],
}

export type RealChoice = keyof typeof REAL_SETTING_CHOICES

export const REAL_FLAGS = ['confirmEjects', 'communicationsSabotage', 'hostMigration'] as const

const isChance = (value: unknown): value is Chance => CHANCES.some((chance) => chance === value)

export const sanitizeRealSettings = (settings: RealSettings, changes: Partial<RealSettings>): RealSettings => {
  const next = { ...settings }
  for (const key of Object.keys(REAL_SETTING_CHOICES) as RealChoice[]) {
    const value = changes[key]
    if (value !== undefined && REAL_SETTING_CHOICES[key].includes(value)) next[key] = value
  }
  for (const key of REAL_FLAGS) {
    const value = changes[key]
    if (typeof value === 'boolean') next[key] = value
  }
  if (isChance(changes.loversChance)) next.loversChance = changes.loversChance
  if (!changes.roles || typeof changes.roles !== 'object') return next
  next.roles = { ...settings.roles }
  SPECIAL_ROLES.filter(isRealRole).forEach((role) => {
    const chance = (changes.roles as Partial<RoleChances>)[role]
    if (isChance(chance)) next.roles[role] = chance
  })
  return next
}
