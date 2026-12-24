import type { Actor } from '../core/player'
import type { ScanAnswer, ScanView } from './types'

export interface RealPlayer extends Actor {
  preferredColor: string | null
  // The identifier of the badge on the player's back.
  badge: string | null
  scan: ScanView | null
  // An answer on its way: every scan takes the same time, so that a refusal cannot be told by its speed.
  pending: { answer: ScanAnswer; seconds: number } | null
}
