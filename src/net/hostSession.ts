import { HostSession as PeerHostSession, type HostEvents, type HostStart } from '@micoli/p2p-game'
import { measureTick } from '../monitoring/gameMetrics'
import type { GameProtocol } from './protocol'
import type { HostControls } from './session'
import type { Transport } from './transport'
import { worldGames, type WorldGame } from './worldGame'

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
