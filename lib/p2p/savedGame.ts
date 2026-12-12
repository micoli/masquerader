import type { Protocol, Replica } from './protocol'

export interface SavedGame<P extends Protocol> {
  replica: Replica<P>
  selfId: string
  savedAt: number
}

export interface SavedGameStore<P extends Protocol> {
  save: (code: string, game: SavedGame<P>) => Promise<void>
  load: (code: string) => Promise<SavedGame<P> | null>
  clear: (code: string) => Promise<void>
}

export const SAVED_GAME_LIFETIME_MS = 24 * 60 * 60 * 1000

const STORE = 'savedGames'

const request = <T>(database: string, run: (store: IDBObjectStore) => IDBRequest<T>, mode: IDBTransactionMode): Promise<T> =>
  new Promise((resolve, reject) => {
    const opening = indexedDB.open(database, 1)
    opening.onupgradeneeded = () => opening.result.createObjectStore(STORE)
    opening.onerror = () => reject(opening.error)
    opening.onblocked = () => reject(new Error('database blocked'))
    opening.onsuccess = () => {
      const connection = opening.result
      const transaction = connection.transaction(STORE, mode)
      const done = run(transaction.objectStore(STORE))
      // Settling once the transaction ended also means a write is on disk.
      transaction.oncomplete = () => {
        connection.close()
        resolve(done.result)
      }
      const fail = () => {
        connection.close()
        reject(transaction.error ?? done.error)
      }
      transaction.onerror = fail
      transaction.onabort = fail
    }
  })

export const indexedDbSavedGames = <P extends Protocol>(database: string): SavedGameStore<P> => ({
  save: (code, game) => request(database, (store) => store.put(game, code), 'readwrite').then(() => {}),
  load: async (code) => (await request<SavedGame<P> | undefined>(database, (store) => store.get(code), 'readonly')) ?? null,
  clear: (code) => request(database, (store) => store.delete(code), 'readwrite').then(() => {}),
})

// Storage can be unavailable (private windows, quota), and a game must then simply go on unsaved.
export const guardedSavedGames = <P extends Protocol>(store: SavedGameStore<P>): SavedGameStore<P> => ({
  save: (code, game) => store.save(code, game).catch(() => {}),
  load: (code) => store.load(code).catch(() => null),
  clear: (code) => store.clear(code).catch(() => {}),
})

export const loadSavedGame = async <P extends Protocol>(
  store: SavedGameStore<P>,
  code: string,
  now = Date.now(),
): Promise<SavedGame<P> | null> => {
  const game = await store.load(code)
  if (!game) return null
  if (now - game.savedAt <= SAVED_GAME_LIFETIME_MS) return game
  await store.clear(code)
  return null
}
