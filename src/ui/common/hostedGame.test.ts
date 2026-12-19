import { describe, expect, it } from 'vitest'
import type { SavedGame, SavedGameStore } from '../../net/session'
import { savedGameCode } from './hostedGame'

const saved: SavedGame = { replica: { epoch: 0, game: {} as never, seats: [], joined: 0 }, selfId: 'host', savedAt: Date.now() }

const storeOf = (kept: SavedGame | null): SavedGameStore => ({
  save: async () => {},
  load: async () => kept,
  clear: async () => {},
})

describe('savedGameCode', () => {
  it('returns the code when a saved game exists', async () => {
    await expect(savedGameCode(storeOf(saved), 'ABC123')).resolves.toBe('ABC123')
  })

  it('returns null without a saved game', async () => {
    await expect(savedGameCode(storeOf(null), 'ABC123')).resolves.toBeNull()
  })

  it('returns null without a code in the URL', async () => {
    await expect(savedGameCode(storeOf(saved), null)).resolves.toBeNull()
  })

  it('returns null for an expired saved game', async () => {
    await expect(savedGameCode(storeOf({ ...saved, savedAt: 0 }), 'ABC123')).resolves.toBeNull()
  })
})
