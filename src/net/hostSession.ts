import { type HostEvents, type HostStart, HostSession as PeerHostSession } from '@micoli/p2p-game'
import { measureTick } from '../monitoring/gameMetrics'
import type { GameProtocol } from './protocol'
import type { HostControls } from './session'
import type { Transport } from './transport'
import { type WorldGame, worldGames } from './worldGame'

export type { HostStart }

export class HostSession extends PeerHostSession<GameProtocol, WorldGame> {
  constructor(transport: Transport, start: HostStart<GameProtocol>, events: HostEvents<GameProtocol> = {}) {
    super(transport, start, { measure: measureTick, ...events }, worldGames)
  }

  get world() {
    return this.game.world
  }

  override get controls(): HostControls {
    return this.game.controls
  }
}
