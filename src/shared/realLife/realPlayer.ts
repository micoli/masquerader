import type { Actor } from '../core/player'
import type { Task } from '../rules/tasks'
import type { ScanView } from './types'

export interface RealPlayer extends Actor {
  preferredColor: string | null
  // The identifier of the badge on the player's back.
  badge: string | null
  scan: ScanView | null
  // The unannounced dead whose badge they have just scanned, and may report.
  found: string | null
  // Nobody came to tell them they are dead, so their phone rings.
  rings: boolean
  // Their next scan of a badge uses their power.
  armed: boolean
  // Says they are at the meeting point.
  arrived: boolean
  // A scan about to be resolved: every one takes the same time, so that a refusal cannot be told by its speed.
  pending: { text: string; seconds: number } | null
  // Made of station codes. `working` is the id of one of them, or of a station code tried in the lobby.
  tasks: Task<string>[]
}
