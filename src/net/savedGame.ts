import type { Replica } from './transport'

export interface SavedGame {
  replica: Replica
  selfId: string
  savedAt: number
}

export interface SavedGameStore {
  save: (code: string, game: SavedGame) => Promise<void>
  load: (code: string) => Promise<SavedGame | null>
  clear: (code: string) => Promise<void>
}

export const SAVED_GAME_LIFETIME_MS = 24 * 60 * 60 * 1000

const DATABASE = 'masquerader'
const STORE = 'savedGames'

const request = <T>(run: (store: IDBObjectStore) => IDBRequest<T>, mode: IDBTransactionMode): Promise<T> =>
  new Promise((resolve, reject) => {
    const opening = indexedDB.open(DATABASE, 1)
    opening.onupgradeneeded = () => opening.result.createObjectStore(STORE)
    opening.onerror = () => reject(opening.error)
    opening.onsuccess = () => {
      const database = opening.result
      const done = run(database.transaction(STORE, mode).objectStore(STORE))
      done.onerror = () => reject(done.error)
      done.onsuccess = () => {
        database.close()
        resolve(done.result)
      }
    }
  })

export const indexedDbSavedGames: SavedGameStore = {
  save: (code, game) => request((store) => store.put(game, code), 'readwrite').then(() => {}),
  load: async (code) => (await request<SavedGame | undefined>((store) => store.get(code), 'readonly')) ?? null,
  clear: (code) => request((store) => store.delete(code), 'readwrite').then(() => {}),
}

// Storage can be unavailable (private windows, quota), and a game must then simply go on unsaved.
export const guardedSavedGames = (store: SavedGameStore): SavedGameStore => ({
  save: (code, game) => store.save(code, game).catch(() => {}),
  load: (code) => store.load(code).catch(() => null),
  clear: (code) => store.clear(code).catch(() => {}),
})

export const loadSavedGame = async (store: SavedGameStore, code: string, now = Date.now()): Promise<SavedGame | null> => {
  const game = await store.load(code)
  if (!game) return null
  if (now - game.savedAt <= SAVED_GAME_LIFETIME_MS) return game
  await store.clear(code)
  return null
}

export const savedGames = guardedSavedGames(indexedDbSavedGames)
