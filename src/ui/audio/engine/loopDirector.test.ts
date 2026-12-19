import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

interface FakeSound {
  src: string
  nextId: number
  volumes: Map<number, number>
  playing: Set<number>
  fades: { to: number; id: number }[]
}

const howls: FakeSound[] = []

vi.mock('howler', () => ({
  Howler: { mute: vi.fn() },
  Howl: class {
    sound: FakeSound
    constructor({ src }: { src: string[] }) {
      this.sound = { src: src[0], nextId: 1, volumes: new Map(), playing: new Set(), fades: [] }
      howls.push(this.sound)
    }
    play = () => {
      const id = this.sound.nextId++
      this.sound.playing.add(id)
      this.sound.volumes.set(id, 0)
      return id
    }
    stop = (id: number) => void this.sound.playing.delete(id)
    volume = (...args: number[]) =>
      args.length === 2 ? void this.sound.volumes.set(args[1], args[0]) : (this.sound.volumes.get(args[0]) ?? 0)
    fade = (_from: number, to: number, _ms: number, id: number) => {
      this.sound.fades.push({ to, id })
      this.sound.volumes.set(id, to)
    }
  },
}))

const store = new Map<string, string>()

beforeEach(() => {
  howls.length = 0
  store.clear()
  vi.useFakeTimers()
  vi.resetModules()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
  })
})

afterEach(() => vi.useRealTimers())

const load = async () => {
  const bus = await import('./audioBus')
  const { createLoopDirector } = await import('./loopDirector')
  return { bus, play: createLoopDirector({ folder: 'music', bus: 'music' }) }
}

const soundOf = (name: string) => howls.find((howl) => howl.src.endsWith(`${name}.mp3`))!

describe('loop director', () => {
  it('fades in the theme of the universe at the music volume', async () => {
    const { bus, play } = await load()
    bus.setBusVolume('music', 0.6)
    play('horror')
    expect(soundOf('horror').playing.size).toBe(1)
    expect(soundOf('horror').fades.at(-1)?.to).toBe(0.6)
  })

  it('crossfades to another universe and stops the previous sound once faded out', async () => {
    const { play } = await load()
    play('horror')
    play('historical')
    expect(soundOf('horror').fades.at(-1)?.to).toBe(0)
    expect(soundOf('horror').playing.size).toBe(1)
    vi.advanceTimersByTime(1500)
    expect(soundOf('horror').playing.size).toBe(0)
    expect(soundOf('historical').playing.size).toBe(1)
  })

  it('starts a fresh sound when coming back after the fade out, never a second one at once', async () => {
    const { play } = await load()
    play('horror')
    play('historical')
    vi.advanceTimersByTime(1500)
    play('horror')
    expect(soundOf('horror').playing.size).toBe(1)
    expect(soundOf('horror').fades.at(-1)?.to).toBeGreaterThan(0)
  })

  it('keeps the sound and fades it back in when returning during the fade out', async () => {
    const { play } = await load()
    play('horror')
    play('historical')
    vi.advanceTimersByTime(500)
    play('horror')
    vi.advanceTimersByTime(5000)
    expect(soundOf('horror').playing.size).toBe(1)
    expect(soundOf('horror').nextId).toBe(2)
    expect(soundOf('horror').fades.at(-1)?.to).toBeGreaterThan(0)
  })

  it('follows the ducking of the bus', async () => {
    const { bus, play } = await load()
    bus.setBusVolume('music', 1)
    play('horror')
    bus.setDucked(true)
    expect(soundOf('horror').fades.at(-1)?.to).toBeLessThan(1)
  })

  it('fades everything out for null', async () => {
    const { play } = await load()
    play('horror')
    play(null)
    vi.advanceTimersByTime(1500)
    expect(soundOf('horror').playing.size).toBe(0)
  })
})
