import type { Actor } from '../core/player'

export interface RealPlayer extends Actor {
  preferredColor: string | null
}
