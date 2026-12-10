import type { BotDifficulty } from '../core/settings'

export interface Profile {
  memorySeconds: number
}

export const PROFILES: Record<BotDifficulty, Profile> = {
  easy: { memorySeconds: 8 },
  normal: { memorySeconds: 15 },
  hard: { memorySeconds: 25 },
}
