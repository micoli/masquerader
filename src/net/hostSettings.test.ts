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

  it('remembers the chance of each special role and of the lovers', () => {
    const first = worldGames.create()
    first.controls.configure({ roles: { ...first.world.settings.roles, forger: 50, jester: 100 }, loversChance: 25 })
    const next = worldGames.create().world.settings
    expect(next.roles).toMatchObject({ forger: 50, jester: 100, butler: 0 })
    expect(next.loversChance).toBe(25)
  })

  it('drops role chances out of range and keeps the others', () => {
    localStorage.setItem('hostSettings', JSON.stringify({ roles: { forger: 33, valet: 75, unknown: 100 }, loversChance: 60 }))
    const loaded = loadHostSettings()
    expect(loaded.roles).toEqual({ ...DEFAULT_SETTINGS.roles, valet: 75 })
    expect(loaded.loversChance).toBe(0)
  })
})
