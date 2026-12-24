import { type BasePowerHost, BasePowers, type BasePowersState, emptyBaseState } from '../roles/basePowers'
import type { RealPlayer } from './realPlayer'

// The powers of a real house: only what needs neither a position nor a sight.
export class RealPowers extends BasePowers<RealPlayer, BasePowersState, BasePowerHost<RealPlayer>> {
  constructor(host: BasePowerHost<RealPlayer>) {
    super(host, emptyBaseState)
  }

  tick(dt: number): void {
    this.cool(dt)
    this.ripen(dt)
  }

  // Seconds a poisoned player has left.
  poisonOf(id: string): number | null {
    const poison = this.state.poisons.find(({ victim }) => victim === id)
    return poison ? Math.ceil(poison.seconds) : null
  }
}
