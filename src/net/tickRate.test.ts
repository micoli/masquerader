import { beforeEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_TICK_RATE, loadTickRate, onTickRateChange, saveTickRate } from './tickRate'

describe('host tick rate kept on the device', () => {
  beforeEach(() => {
    const store = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => void store.set(key, value),
    })
  })

  it('falls back to the default', () => {
    expect(loadTickRate()).toBe(DEFAULT_TICK_RATE)
  })

  it('keeps a chosen rate', () => {
    saveTickRate(15)
    expect(loadTickRate()).toBe(15)
  })

  it('ignores a rate out of range', () => {
    localStorage.setItem('hostTickRate', '240')
    expect(loadTickRate()).toBe(DEFAULT_TICK_RATE)
  })
})

describe('following the tick rate', () => {
  it('tells the listeners about a new rate until they stop', () => {
    const listener = vi.fn()
    const stop = onTickRateChange(listener)
    saveTickRate(25)
    stop()
    saveTickRate(10)
    expect(listener).toHaveBeenCalledExactlyOnceWith(25)
  })
})
