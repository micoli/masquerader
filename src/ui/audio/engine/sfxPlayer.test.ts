import { beforeEach, describe, expect, it, vi } from 'vitest'

const howls: {
  state: string
  handlers: Record<string, () => void>
  play: ReturnType<typeof vi.fn>
  volume: ReturnType<typeof vi.fn>
}[] = []

vi.mock('howler', () => ({
  Howler: { mute: vi.fn() },
  Howl: class {
    state = vi.fn(() => this.status)
    status = 'loading'
    play = vi.fn(() => 7)
    volume = vi.fn()
    handlers: Record<string, () => void> = {}
    once = (event: string, handler: () => void) => void (this.handlers[event] = handler)
    constructor() {
      howls.push(this as never)
    }
  },
}))
vi.mock('../synth', () => ({ playTune: vi.fn() }))

const store = new Map<string, string>()

beforeEach(() => {
  howls.length = 0
  store.clear()
  vi.resetModules()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
  })
})

const load = async () => ({
  sfx: await import('./sfxPlayer'),
  synth: await import('../synth'),
  bus: await import('./audioBus'),
})

describe('playSfx', () => {
  it('falls back to the synthesizer while the file is not loaded', async () => {
    const { sfx, synth } = await load()
    sfx.playSfx('kill')
    expect(synth.playTune).toHaveBeenCalledWith('kill')
  })

  it('plays the file at the sfx volume once loaded', async () => {
    const { sfx, synth, bus } = await load()
    sfx.preloadSfx(['win'])
    Object.assign(howls[0], { status: 'loaded' })
    bus.setBusVolume('sfx', 0.5)
    sfx.playSfx('win')
    expect(howls[0].volume).toHaveBeenCalledWith(0.5, 7)
    expect(howls[0].play).toHaveBeenCalled()
    expect(synth.playTune).not.toHaveBeenCalled()
  })

  it('keeps using the synthesizer when the file failed to load', async () => {
    const { sfx, synth } = await load()
    sfx.preloadSfx(['task'])
    howls[0].handlers.loaderror()
    sfx.playSfx('task')
    expect(synth.playTune).toHaveBeenCalledWith('task')
    expect(howls).toHaveLength(1)
  })

  it('is silent when muted', async () => {
    const { sfx, synth, bus } = await load()
    bus.setMuted(true)
    sfx.playSfx('task')
    expect(synth.playTune).not.toHaveBeenCalled()
  })
})
