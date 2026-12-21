import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('howler', () => ({ Howler: { mute: vi.fn() } }))

const store = new Map<string, string>()

beforeEach(() => {
  store.clear()
  vi.resetModules()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
  })
})

describe('audioBus', () => {
  it('keeps the volume of each bus and clamps it', async () => {
    const bus = await import('./audioBus')
    bus.setBusVolume('music', 2)
    expect(bus.busVolume('music')).toBe(1)
    bus.setBusVolume('sfx', 0.25)
    expect(bus.busVolume('sfx')).toBe(0.25)
  })

  it('lowers music and ambience, not effects, while ducked', async () => {
    const bus = await import('./audioBus')
    bus.setBusVolume('music', 1)
    bus.setBusVolume('sfx', 1)
    bus.setDucked(true)
    expect(bus.playbackVolume('music')).toBeLessThan(1)
    expect(bus.playbackVolume('sfx')).toBe(1)
    bus.setDucked(false)
    expect(bus.playbackVolume('music')).toBe(1)
  })

  it('tells the listeners when the volume or the ducking changes', async () => {
    const bus = await import('./audioBus')
    const listener = vi.fn()
    bus.onBusChange(listener)
    bus.setDucked(true)
    bus.setDucked(true)
    bus.setBusVolume('music', 0.5)
    expect(listener).toHaveBeenCalledTimes(2)
  })

  it('silences a disabled bus whatever its volume', async () => {
    const bus = await import('./audioBus')
    const listener = vi.fn()
    bus.onBusChange(listener)
    bus.setBusVolume('music', 1)
    bus.setBusEnabled('music', false)
    expect(bus.isBusEnabled('music')).toBe(false)
    expect(bus.playbackVolume('music')).toBe(0)
    expect(bus.playbackVolume('sfx')).toBeGreaterThan(0)
    bus.setBusEnabled('music', true)
    expect(bus.playbackVolume('music')).toBe(1)
    expect(listener).toHaveBeenCalledTimes(3)
  })
})
