import { type BasePowerHost, BasePowers, type BasePowersState, emptyBaseState } from '../roles/basePowers'
import { SPECS } from '../roles/roles'
import type { RealPlayer } from './realPlayer'
import type { RealPowerView } from './types'

// The powers of a real house: only what needs neither a position nor a sight.
export class RealPowers extends BasePowers<RealPlayer, BasePowersState, BasePowerHost<RealPlayer>> {
  constructor(host: BasePowerHost<RealPlayer>) {
    super(host, emptyBaseState)
  }

  tick(dt: number): void {
    this.cool(dt)
    this.ripen(dt)
  }

  viewOf(player: RealPlayer): RealPowerView | null {
    const view = this.view(player, false)
    if (!view || player.special === 'firefighter') return null
    const { ready, cooldown, wait, tally } = view
    return { byScan: view.aim === 'near', ready, cooldown, wait, tally, armed: player.armed }
  }

  toggle(player: RealPlayer): void {
    const view = this.viewOf(player)
    player.armed = !player.armed && !!view?.byScan && view.ready
  }

  // The only power that names its target from afar.
  choose(player: RealPlayer, target: string): void {
    if (player.special && SPECS[player.special].aim === 'player') this.use(player, { target }, false)
  }

  // Uses an armed power on whoever wears the badge just scanned.
  aim(player: RealPlayer, target: RealPlayer): boolean {
    if (player.special === 'pickpocket' && (target.role === 'impostor' || !target.working)) return false
    return this.use(player, { target: target.id }, false)
  }

  // Seconds a poisoned player has left.
  poisonOf(id: string): number | null {
    const poison = this.state.poisons.find(({ victim }) => victim === id)
    return poison ? Math.ceil(poison.seconds) : null
  }
}
