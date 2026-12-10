import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { GuestSession } from './guestSession'
import { HostSession } from './hostSession'
import { LocalHub } from './localHub'
import type { SessionState } from './session'
import type { VoiceRoute } from './transport'

const ticks = vi.hoisted(() => new Set<() => void>())

vi.mock('./ticker', () => ({
  startTicker: (_: number, onTick: () => void) => {
    ticks.add(onTick)
    return () => ticks.delete(onTick)
  },
}))

const flush = () => {
  vi.runAllTimers()
  ticks.forEach((tick) => tick())
  vi.runAllTimers()
}

const joinAs = (hub: LocalHub, peerId: string, token: string, name = 'Guest') => {
  const guest = new GuestSession(hub.connect(peerId), name, token)
  const state: { current: SessionState } = { current: { snapshot: null, error: null } }
  guest.subscribe((next) => (state.current = next))
  return { guest, state }
}

describe('sessions', () => {
  beforeEach(() => void vi.useFakeTimers())
  afterEach(() => {
    ticks.clear()
    vi.useRealTimers()
  })

  it('lets a guest join and then learn that the host left', () => {
    const hub = new LocalHub()
    const host = new HostSession(hub.connect('host'), 'Host')
    const { state } = joinAs(hub, 'g1', 't1')
    flush()
    expect(state.current.snapshot?.roster).toHaveLength(2)
    host.leave()
    flush()
    expect(state.current.error).toBe('hostLeft')
  })

  it('gives a returning guest their place back', () => {
    const hub = new LocalHub()
    const host = new HostSession(hub.connect('host'), 'Host')
    const first = joinAs(hub, 'g1', 't1')
    flush()
    const id = first.state.current.snapshot!.selfId
    host.controls.addBot()
    host.controls.addBot()
    host.controls.start()
    first.guest.leave()
    flush()
    const second = joinAs(hub, 'g2', 't1')
    flush()
    expect(second.state.current.snapshot?.selfId).toBe(id)
    expect(second.state.current.snapshot?.roster).toHaveLength(4)
  })

  it('brings a guest back as a waiting player under their name once their place is lost', () => {
    const hub = new LocalHub()
    const host = new HostSession(hub.connect('host'), 'Host')
    const first = joinAs(hub, 'g1', 't1', 'Alice')
    flush()
    host.controls.addBot()
    host.controls.addBot()
    host.controls.start()
    first.guest.leave()
    flush()
    host.world.step(61)
    const second = joinAs(hub, 'g2', 't1', 'Other device')
    flush()
    const snapshot = second.state.current.snapshot!
    const self = snapshot.roster.find((player) => player.id === snapshot.selfId)
    expect(self).toMatchObject({ name: 'Alice', waiting: true })
  })

  it('tells a guest that another tab took their place', () => {
    const hub = new LocalHub()
    new HostSession(hub.connect('host'), 'Host')
    const first = joinAs(hub, 'g1', 't1')
    flush()
    const second = joinAs(hub, 'g2', 't1')
    flush()
    expect(first.state.current.error).toBe('replaced')
    expect(second.state.current.snapshot?.roster).toHaveLength(2)
  })

  it('seats a guest in place of a bot when the game is full', () => {
    const hub = new LocalHub()
    const host = new HostSession(hub.connect('host'), 'Host')
    for (let i = 0; i < 9; i++) host.controls.addBot()
    const { state } = joinAs(hub, 'g1', 't1')
    flush()
    expect(state.current.error).toBeNull()
    const roster = state.current.snapshot?.roster ?? []
    expect(roster).toHaveLength(10)
    expect(roster.filter((p) => p.bot)).toHaveLength(8)
  })
  it('routes voices only between players who turned voice chat on', async () => {
    const hub = new LocalHub()
    const host = new HostSession(hub.connect('host'), 'Host')
    const { guest } = joinAs(hub, 'g1', 't1')
    const routes: { host?: VoiceRoute; guest?: VoiceRoute } = {}
    host.subscribeVoice((route) => (routes.host = route))
    guest.subscribeVoice((route) => (routes.guest = route))
    await Promise.resolve()
    flush()
    flush()
    flush()
    expect(routes.guest).toEqual({ listeners: [], speakers: {} })
    host.act({ kind: 'voice', enabled: true })
    guest.act({ kind: 'voice', enabled: true })
    flush()
    flush()
    flush()
    expect(routes.guest).toEqual({ listeners: ['host'], speakers: { host: { id: 'host', volume: 1 } } })
    expect(routes.host?.listeners).toEqual(['g1'])
  })
})
