import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { wearing } from '../shared/core/outfit.fixture'
import { GameSession } from './gameSession'
import { GuestSession, HOST_GRACE_MS } from './guestSession'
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
  const guest = new GuestSession(hub.connect(peerId), { name, token })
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
    const host = new HostSession(hub.connect('host'), { name: 'Host', token: 'host-token' })
    const { state } = joinAs(hub, 'g1', 't1')
    flush()
    expect(state.current.snapshot?.roster).toHaveLength(2)
    host.leave()
    flush()
    expect(state.current.error).toBe('hostLeft')
  })

  it('dresses a guest as they asked when joining', () => {
    const hub = new LocalHub()
    new HostSession(hub.connect('host'), { name: 'Host', token: 'host-token', dress: { outfit: wearing('character-male-a'), color: '#2b9348' } })
    const guest = new GuestSession(hub.connect('g1'), { name: 'Guest', token: 't1', dress: { outfit: wearing('character-female-e'), color: '#7b2cbf' } })
    const state: { current: SessionState } = { current: { snapshot: null, error: null } }
    guest.subscribe((next) => (state.current = next))
    flush()
    const self = state.current.snapshot!.roster.find((p) => p.id === state.current.snapshot!.selfId)
    expect(self).toMatchObject({ outfit: wearing('character-female-e'), color: '#7b2cbf' })
  })

  it('gives a returning guest their place back', () => {
    const hub = new LocalHub()
    const host = new HostSession(hub.connect('host'), { name: 'Host', token: 'host-token' })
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
    const host = new HostSession(hub.connect('host'), { name: 'Host', token: 'host-token' })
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
    new HostSession(hub.connect('host'), { name: 'Host', token: 'host-token' })
    const first = joinAs(hub, 'g1', 't1')
    flush()
    const second = joinAs(hub, 'g2', 't1')
    flush()
    expect(first.state.current.error).toBe('replaced')
    expect(second.state.current.snapshot?.roster).toHaveLength(2)
  })

  it('seats a guest in place of a bot when the game is full', () => {
    const hub = new LocalHub()
    const host = new HostSession(hub.connect('host'), { name: 'Host', token: 'host-token' })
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
    const host = new HostSession(hub.connect('host'), { name: 'Host', token: 'host-token' })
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

describe('host migration', () => {
  beforeEach(() => void vi.useFakeTimers())
  afterEach(() => {
    ticks.clear()
    vi.useRealTimers()
  })

  // Delivers messages and runs ticks without letting the grace period run out.
  const settle = async () => {
    for (let i = 0; i < 10; i++) {
      await vi.advanceTimersByTimeAsync(1)
      ticks.forEach((tick) => tick())
    }
    await vi.advanceTimersByTimeAsync(1)
  }

  const play = (hub: LocalHub, peerId: string, name: string, hosting = false) => {
    const transport = hub.connect(peerId)
    const arrival = { name, token: `${peerId}-token` }
    const session = hosting ? GameSession.host(transport, arrival) : GameSession.join(transport, arrival)
    const state: { current: SessionState } = { current: { snapshot: null, error: null } }
    session.subscribe((next) => (state.current = next))
    return { session, state }
  }

  const startRound = async () => {
    const hub = new LocalHub()
    const host = play(hub, 'h', 'Host', true)
    const first = play(hub, 'a', 'Ann')
    const second = play(hub, 'b', 'Bob')
    await settle()
    host.session.controls!.configure({ hostMigration: true })
    host.session.controls!.addBot()
    host.session.controls!.start()
    await settle()
    return { hub, host, first, second }
  }

  it('lets the successor resume the round once the host stays away', async () => {
    const { hub, host, first, second } = await startRound()
    expect(first.state.current.snapshot?.successor).toBe(first.state.current.snapshot?.selfId)
    hub.disconnect('h')
    await settle()
    expect(second.state.current.error).toBe('hostAway')
    await vi.advanceTimersByTimeAsync(HOST_GRACE_MS)
    await settle()
    await settle()
    expect(first.session.hosting).toBe(true)
    expect(host.session.hosting).toBe(true)
    const snapshot = second.state.current.snapshot!
    expect(second.state.current.error).toBeNull()
    expect(snapshot.phase).toBe('playing')
    expect(snapshot.roster.find((p) => p.id === 'host')?.connected).toBe(false)
    expect(snapshot.roster.filter((p) => p.connected)).toHaveLength(3)
  })

  it('takes the former host back as a guest in its own place', async () => {
    const { hub, host, first } = await startRound()
    hub.disconnect('h')
    await settle()
    await vi.advanceTimersByTimeAsync(HOST_GRACE_MS)
    await settle()
    hub.reconnect('h')
    await settle()
    await settle()
    expect(host.session.hosting).toBe(false)
    expect(host.state.current.snapshot?.selfId).toBe('host')
    expect(first.state.current.snapshot?.roster.find((p) => p.id === 'host')?.connected).toBe(true)
  })

  it('carries on without migration when the host comes back in time', async () => {
    const { hub, first, second } = await startRound()
    hub.disconnect('h')
    await settle()
    hub.reconnect('h')
    await settle()
    await settle()
    await vi.advanceTimersByTimeAsync(HOST_GRACE_MS * 2)
    await settle()
    expect(first.session.hosting).toBe(false)
    expect(second.state.current.error).toBeNull()
  })

  it('ends the game when the successor leaves along with the host', async () => {
    const { hub, second } = await startRound()
    hub.disconnect('a')
    hub.disconnect('h')
    await settle()
    await vi.advanceTimersByTimeAsync(HOST_GRACE_MS * 2)
    await settle()
    expect(second.state.current.error).toBe('hostLeft')
  })
})
