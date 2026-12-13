import type { BotDifficulty } from '../core/settings'
import type { Remark } from '../core/types'

export interface Profile {
  memorySeconds: number
  reactionSeconds: number
  heeds: Remark[]
  checksAlibis: boolean
  weighsCredibility: boolean
  keepsContradictions: boolean
  slanderChance: number
  liesCarefully: boolean
  vouchesForPartner: boolean
  framesBoldly: boolean
  selfReportChance: number
}

const EVERY_CLAIM: Remark[] = ['sawKill', 'sawVent', 'contradiction', 'nearBody', 'suspect']

export const PROFILES: Record<BotDifficulty, Profile> = {
  easy: {
    memorySeconds: 8,
    reactionSeconds: 12,
    heeds: EVERY_CLAIM,
    checksAlibis: false,
    weighsCredibility: false,
    keepsContradictions: false,
    slanderChance: 0.5,
    liesCarefully: false,
    vouchesForPartner: false,
    framesBoldly: false,
    selfReportChance: 0,
  },
  normal: {
    memorySeconds: 15,
    reactionSeconds: 8,
    heeds: EVERY_CLAIM,
    checksAlibis: true,
    weighsCredibility: false,
    keepsContradictions: true,
    slanderChance: 1,
    liesCarefully: true,
    vouchesForPartner: false,
    framesBoldly: false,
    selfReportChance: 0,
  },
  hard: {
    memorySeconds: 25,
    reactionSeconds: 6,
    heeds: EVERY_CLAIM,
    checksAlibis: true,
    weighsCredibility: true,
    keepsContradictions: true,
    slanderChance: 1,
    liesCarefully: true,
    vouchesForPartner: true,
    framesBoldly: true,
    selfReportChance: 0.3,
  },
}
