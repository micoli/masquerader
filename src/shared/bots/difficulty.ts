import type { BotDifficulty } from '../core/settings'
import type { Remark } from '../core/types'

// How many special powers a bot uses: none, the simple ones, or all of them.
export type PowerReach = 'none' | 'simple' | 'all'

// How a bot picks the rooms it wanders to: at random, the longest unseen, or the longest unseen near its work.
export type WanderStyle = 'random' | 'stale' | 'discreet'

export interface Profile {
  wander: WanderStyle
  // An impostor bot that stalks waits for its prey to be alone and for a moment to strike.
  stalks: boolean
  // One that is wary also holds back after a crewmate saw it.
  wary: boolean
  // After a kill, an impostor bot that covers itself shows up among crewmates far from the body.
  covers: boolean
  powers: PowerReach
  memorySeconds: number
  logSeconds: number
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

const EVERY_CLAIM: Remark[] = ['sawKill', 'sawVent', 'contradiction', 'nearBody', 'suspect', 'looksSick']

export const PROFILES: Record<BotDifficulty, Profile> = {
  easy: {
    wander: 'random',
    stalks: false,
    wary: false,
    covers: false,
    powers: 'none',
    memorySeconds: 8,
    logSeconds: 30,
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
    wander: 'stale',
    stalks: true,
    wary: false,
    covers: true,
    powers: 'simple',
    memorySeconds: 15,
    logSeconds: 90,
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
    wander: 'discreet',
    stalks: true,
    wary: true,
    covers: true,
    powers: 'all',
    memorySeconds: 25,
    logSeconds: 180,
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
