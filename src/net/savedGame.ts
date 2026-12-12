import {
  SAVED_GAME_LIFETIME_MS,
  guardedSavedGames,
  indexedDbSavedGames,
  loadSavedGame,
  type SavedGame as PeerSavedGame,
  type SavedGameStore as PeerSavedGameStore,
} from '../../lib/p2p'
import type { GameProtocol } from './protocol'

export type SavedGame = PeerSavedGame<GameProtocol>
export type SavedGameStore = PeerSavedGameStore<GameProtocol>

export const savedGames = guardedSavedGames(indexedDbSavedGames<GameProtocol>('masquerader'))

export { loadSavedGame, SAVED_GAME_LIFETIME_MS }
