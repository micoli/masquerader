import { PeerSession, type Persist as PeerPersist } from '@micoli/p2p-game'
import { measureTick } from '../monitoring/gameMetrics'
import type { GameProtocol } from './protocol'
import type { HostStart } from './hostSession'
import type { SavedGame } from './savedGame'
import type { HostControls, Session } from './session'
import type { Arrival, Transport } from './transport'
import { worldGames, type WorldGame } from './worldGame'

export type Persist = PeerPersist<GameProtocol>

// A player's session for the whole game, switching between host and guest as the host migrates.
export class GameSession extends PeerSession<GameProtocol, WorldGame> implements Session {
  private constructor(transport: Transport, arrival: Arrival, start: HostStart<GameProtocol> | null, persist?: Persist) {
    super(transport, arrival, start, { factory: worldGames, persist, measure: measureTick })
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

  override get controls(): HostControls | undefined {
    return super.controls as HostControls | undefined
  }
}
