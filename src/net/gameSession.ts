import { type Persist as PeerPersist, PeerSession } from '@micoli/p2p-game'
import { measureTick } from '../monitoring/gameMetrics'
import { type GameMode, gamesOf, isRealState, loadRealLife } from './gameModes'
import type { GameProtocol } from './protocol'
import type { Arrival, HostControls, HostStart, SavedGame, Session, SessionState, Transport } from './session'
import { loadTickRate, onTickRateChange } from './tickRate'
import type { WorldGame } from './worldGame'

export type Persist = PeerPersist<GameProtocol>

// A player's session for the whole game, switching between host and guest as the host migrates.
export class GameSession extends PeerSession<GameProtocol, WorldGame> implements Session {
  // The host does not repeat an unchanged snapshot, which a screen opened late would then miss.
  latest: SessionState = { snapshot: null, error: null }
  private readonly stopFollowingTickRate: () => void

  private constructor(
    transport: Transport,
    arrival: Arrival,
    start: HostStart<GameProtocol> | null,
    persist?: Persist,
    mode: GameMode = '3d',
  ) {
    super(transport, arrival, start, { factory: gamesOf(mode), persist, measure: measureTick, tickHz: loadTickRate() })
    this.stopFollowingTickRate = onTickRateChange((rate) => this.setTickHz(rate))
    this.subscribe((state) => (this.latest = state))
    this.prepareTakeover()
  }

  static host(transport: Transport, arrival: Arrival, persist?: Persist, mode?: GameMode): GameSession {
    return new GameSession(transport, arrival, arrival, persist, mode)
  }

  static resume(transport: Transport, arrival: Arrival, { replica, selfId }: SavedGame, persist?: Persist): GameSession {
    return new GameSession(transport, arrival, { replica, selfId }, persist)
  }

  static join(transport: Transport, arrival: Arrival): GameSession {
    return new GameSession(transport, arrival, null)
  }

  // A guest of a real-life game may have to host it later, when there is no time left to download it.
  private prepareTakeover(): void {
    const stop = this.subscribe((state) => {
      if (!state.snapshot) return
      if (!isRealState(state)) return stop()
      void loadRealLife().then(stop, () => {})
    })
  }

  override leave() {
    this.stopFollowingTickRate()
    return super.leave()
  }

  override get controls(): HostControls | undefined {
    return super.controls as HostControls | undefined
  }
}
