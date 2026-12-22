import { describe, expect, it } from 'vitest'
import { lastGamePath } from './lastGame'

const saved = JSON.stringify({ path: '/game/ABC123?join', savedAt: 1000 })

describe('lastGamePath', () => {
  it('returns the path of a recent game', () => {
    expect(lastGamePath(saved, 2000)).toBe('/game/ABC123?join')
  })

  it('ignores a game left too long ago', () => {
    expect(lastGamePath(saved, 1000 + 3 * 60 * 60 * 1000)).toBeNull()
  })

  it('returns null without a usable game', () => {
    expect(lastGamePath(null, 2000)).toBeNull()
    expect(lastGamePath('{', 2000)).toBeNull()
  })
})
