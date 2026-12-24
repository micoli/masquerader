import { BOILER_SECONDS } from '../core/config'
import type { SabotageKind } from '../core/types'

export class Sabotage {
  private remaining: number

  constructor(
    readonly kind: SabotageKind,
    boilerSeconds = BOILER_SECONDS,
  ) {
    this.remaining = kind === 'boiler' ? boilerSeconds : Infinity
  }

  // Seconds before the explosion; null for a sabotage that lasts until its repair.
  get seconds(): number | null {
    return this.kind === 'boiler' ? Math.ceil(this.remaining) : null
  }

  // The boiler needs a different player on each of its stations, given here by station; the others are repaired by hand.
  step(dt: number, [first = [], second = []]: readonly (readonly string[])[]): 'repaired' | 'exploded' | null {
    if (this.kind !== 'boiler') return null
    if (first.some((a) => second.some((b) => a !== b))) return 'repaired'
    this.remaining -= dt
    return this.remaining <= 0 ? 'exploded' : null
  }
}
