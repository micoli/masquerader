import type { Session as LibSession, SessionState as LibSessionState, PlayerLink } from '@micoli/p2p-game'
import type { Settings } from '../shared/core/settings'
import type { GameProtocol } from './protocol'

export type { PlayerLink }

export type SessionState = LibSessionState<GameProtocol['snapshot']>

export interface HostControls {
  start: () => void
  backToLobby: () => void
  addBot: () => void
  removeBot: () => void
  configure: (changes: Partial<Settings>) => void
}

export interface Session extends LibSession<GameProtocol> {
  controls?: HostControls
}
