import { type Persist as PeerPersist, PeerSession } from '@micoli/p2p-game'
import { measureTick } from '../monitoring/gameMetrics'
import type { GameProtocol } from './protocol'
import type { Arrival, HostControls, HostStart, SavedGame, Session, Transport } from './session'
import { loadTickRate, onTickRateChange } from './tickRate'
import { type WorldGame, worldGames } from './worldGame'

export type Persist = PeerPersist<GameProtocol>

// A player's session for the whole game, switching between host and guest as the host migrates.
export class GameSession extends PeerSession<GameProtocol, WorldGame> implements Session {
  private readonly stopFollowingTickRate: () => void

  private constructor(transport: Transport, arrival: Arrival, start: HostStart<GameProtocol> | null, persist?: Persist) {
    super(transport, arrival, start, { factory: worldGames, persist, measure: measureTick, tickHz: loadTickRate() })
    this.stopFollowingTickRate = onTickRateChange((rate) => this.setTickHz(rate))
  }

  static host(transport: Transport, arrival: Arrival, persist?: Persist): GameSession {
    return new GameSession(transport, arrival, arrival, persist)
  }

  static resume(transport: Transport, arrival: Arrival, { replica, selfId }: SavedGame, persist?: Persist): GameSession {
    return new GameSession(transport, arrival, { replica, selfId }, persist)
  }

  static join(transport: Transport, arrival: Arrival): GameSession {
    return new GameSession(transport, arrival, null)
  }

  override leave() {
    this.stopFollowingTickRate()
    return super.leave()
  }

  override get controls(): HostControls | undefined {
    return super.controls as HostControls | undefined
  }
}
