import { beforeEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_SETTINGS } from '../shared/core/settings'
import { loadHostSettings, saveHostSettings } from './hostSettings'
import { worldGames } from './worldGame'

describe('host settings kept on the device', () => {
  beforeEach(() => {
    const store = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => void store.set(key, value),
    })
  })

  it('falls back to the defaults', () => {
    expect(loadHostSettings()).toEqual(DEFAULT_SETTINGS)
  })

  it('ignores a corrupted value', () => {
    localStorage.setItem('hostSettings', '{nope')
    expect(loadHostSettings()).toEqual(DEFAULT_SETTINGS)
  })

  it('drops values out of range', () => {
    localStorage.setItem('hostSettings', JSON.stringify({ killCooldown: 7, taskCount: 5 }))
    expect(loadHostSettings()).toEqual({ ...DEFAULT_SETTINGS, taskCount: 5 })
  })

  it('remembers what the host configures for the next game', () => {
    const first = worldGames.create()
    first.controls.configure({ impostors: 2, doorsSabotage: true })
    expect(localStorage.getItem('hostSettings')).not.toBeNull()
    expect(worldGames.create().world.settings).toMatchObject({ impostors: 2, doorsSabotage: true })
  })

  it('round-trips a full settings object', () => {
    const settings = { ...DEFAULT_SETTINGS, votingSeconds: 60, botDifficulty: 'hard' as const }
    saveHostSettings(settings)
    expect(loadHostSettings()).toEqual(settings)
  })
})
