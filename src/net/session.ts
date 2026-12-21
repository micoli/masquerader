import {
  createTrysteroTransport as createTransport,
  guardedSavedGames,
  HOST_GRACE_MS,
  type HostStart,
  indexedDbSavedGames,
  type Message as LibMessage,
  type Replica as LibReplica,
  type Session as LibSession,
  type SessionState as LibSessionState,
  type Transport as LibTransport,
  type TransportHandlers as LibTransportHandlers,
  type LinkStats,
  loadSavedGame,
  type MediaChannel,
  GuestSession as PeerGuestSession,
  LocalHub as PeerLocalHub,
  type SavedGame as PeerSavedGame,
  type SavedGameStore as PeerSavedGameStore,
  type PlayerLink,
  SAVED_GAME_LIFETIME_MS,
  type Seat,
  type Speaker,
  type VoiceRoute,
} from '@micoli/p2p-game'
import type { Settings } from '../shared/core/settings'
import { compressedTransport } from './compressedTransport'
import type { GameProtocol } from './protocol'

export type { Arrival } from './protocol'
export type { HostStart, LinkStats, MediaChannel, PlayerLink, Seat, Speaker, VoiceRoute }
export { HOST_GRACE_MS, loadSavedGame, SAVED_GAME_LIFETIME_MS }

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

export type Message = LibMessage<GameProtocol>
export type Replica = LibReplica<GameProtocol>
export type Transport = LibTransport<GameProtocol>
export type TransportHandlers = LibTransportHandlers<GameProtocol>

export type SavedGame = PeerSavedGame<GameProtocol>
export type SavedGameStore = PeerSavedGameStore<GameProtocol>

export const savedGames = guardedSavedGames(indexedDbSavedGames<GameProtocol>('masquerader'))

export class GuestSession extends PeerGuestSession<GameProtocol> {}

export class LocalHub extends PeerLocalHub<GameProtocol> {}

const APP_ID = 'masquerader'

const COMPRESSION_FLAG = 'masquerader.compressSnapshots'

const compressing = () => localStorage.getItem(COMPRESSION_FLAG) !== '0'

export const createTrysteroTransport = (code: string): Transport =>
  compressedTransport(createTransport<GameProtocol>(APP_ID, code), { send: compressing() })
