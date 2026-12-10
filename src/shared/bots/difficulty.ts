import type { BotDifficulty } from '../core/settings'
import type { Remark } from '../core/types'

export interface Profile {
  memorySeconds: number
  heeds: Remark[]
  checksAlibis: boolean
  weighsCredibility: boolean
  keepsContradictions: boolean
}

const EVERY_CLAIM: Remark[] = ['sawKill', 'sawVent', 'contradiction', 'nearBody', 'suspect']

export const PROFILES: Record<BotDifficulty, Profile> = {
  easy: { memorySeconds: 8, heeds: ['sawKill', 'sawVent'], checksAlibis: false, weighsCredibility: false, keepsContradictions: false },
  normal: { memorySeconds: 15, heeds: EVERY_CLAIM, checksAlibis: true, weighsCredibility: false, keepsContradictions: true },
  hard: { memorySeconds: 25, heeds: EVERY_CLAIM, checksAlibis: true, weighsCredibility: true, keepsContradictions: true },
}
