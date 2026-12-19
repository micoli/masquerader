import { loadSavedGame, type SavedGameStore } from '../../net/session'
import { invitedCode } from './invite'

// The host reopening its own game URL has no join flag: a saved game for the code means it must look for its game.
export const savedGameCode = async (store: SavedGameStore, code = invitedCode()) => {
  if (!code) return null
  return (await loadSavedGame(store, code)) ? code : null
}
