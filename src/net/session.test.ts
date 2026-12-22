import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { wardrobeOf } from '../shared/core/outfit'
import { wearing } from '../shared/core/outfit.fixture'
import { World } from '../shared/core/world'
import { claimName } from './claimName'
import { GameSession, type Persist } from './gameSession'
import { HostSession } from './hostSession'
import type { SessionState, Transport, VoiceRoute } from './session'
import {
  GuestSession,
  HOST_GRACE_MS,
  LocalHub,
  loadSavedGame,
  SAVED_GAME_LIFETIME_MS,
  type SavedGame,
  type SavedGameStore,
} from './session'

// A bit over one tick of the host, so the send rate lets an update through at each one.
const TICK_MS = 34

const ticks = vi.hoisted(() => new Set<() => void>())

vi.mock('@micoli/p2p-game/ticker', () => ({
  startTicker: (_: number, onTick: () => void) => {
    ticks.add(onTick)
    return () => ticks.delete(onTick)
  },
}))

// The real packing streams through gzip outside the fake timers, which a slow machine does not always finish in time.
vi.mock('@micoli/p2p-game/replicaPacking', () => ({
  packReplica: async (replica: unknown) => JSON.stringify(replica),
  unpackReplica: async (packed: string) => JSON.parse(packed),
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
    new HostSession(hub.connect('host'), {
      name: 'Host',
      token: 'host-token',
      dress: { wardrobe: wardrobeOf(wearing('character-male-a')), color: '#2b9348' },
    })
    const guest = new GuestSession(hub.connect('g1'), {
      name: 'Guest',
      token: 't1',
      dress: { wardrobe: wardrobeOf(wearing('character-female-e')), color: '#7b2cbf' },
    })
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

  it('gives a guest coming back the name they typed since', () => {
    const hub = new LocalHub()
    const host = new HostSession(hub.connect('host'), { name: 'Host', token: 'host-token' })
    const first = joinAs(hub, 'g1', 't1', 'Alice')
    flush()
    first.guest.leave()
    flush()
    const second = joinAs(hub, 'g2', 't1', 'Alicia')
    claimName(second.guest, 'Alicia')
    flush()
    flush()
    expect(host.world.snapshotFor('host').roster.map((player) => player.name)).toEqual(['Host', 'Alicia'])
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
    for (let i = 0; i < 15; i++) host.controls.addBot()
    const { state } = joinAs(hub, 'g1', 't1')
    flush()
    expect(state.current.error).toBeNull()
    const roster = state.current.snapshot?.roster ?? []
    expect(roster).toHaveLength(16)
    expect(roster.filter((p) => p.bot)).toHaveLength(14)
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
      await vi.advanceTimersByTimeAsync(TICK_MS)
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

describe('saved game', () => {
  beforeEach(() => void vi.useFakeTimers())
  afterEach(() => {
    ticks.clear()
    vi.useRealTimers()
  })

  const settle = async () => {
    for (let i = 0; i < 10; i++) {
      await vi.advanceTimersByTimeAsync(TICK_MS)
      ticks.forEach((tick) => tick())
    }
    await vi.advanceTimersByTimeAsync(1)
  }

  const play = (transport: Transport, peerId: string, name: string, start?: 'host' | SavedGame, persist?: Persist) => {
    const arrival = { name, token: `${peerId.replace(/\d$/, '')}-token` }
    const session =
      start === 'host'
        ? GameSession.host(transport, arrival, persist)
        : start
          ? GameSession.resume(transport, arrival, start, persist)
          : GameSession.join(transport, arrival)
    const state: { current: SessionState } = { current: { snapshot: null, error: null } }
    session.subscribe((next) => (state.current = next))
    return { session, state }
  }

  const startRound = async (hostMigration = true) => {
    const hub = new LocalHub()
    const saved: { current: SavedGame | null } = { current: null }
    const persist: Persist = (replica, selfId) => (saved.current = { replica, selfId, savedAt: 0 })
    const host = play(hub.connect('h'), 'h', 'Host', 'host', persist)
    const first = play(hub.connect('a'), 'a', 'Ann')
    const second = play(hub.connect('b'), 'b', 'Bob')
    await settle()
    host.session.controls!.configure({ hostMigration })
    host.session.controls!.addBot()
    host.session.controls!.start()
    await settle()
    return { hub, host, first, second, saved }
  }

  it('keeps the game on the host device as it goes', async () => {
    const { saved } = await startRound()
    expect(saved.current?.selfId).toBe('host')
    expect(saved.current?.replica.epoch).toBe(0)
    expect(World.restore(saved.current!.replica.game).phase).toBe('playing')
  })

  it('keeps the game on the device even when host takeover is off', async () => {
    const { saved } = await startRound(false)
    expect(saved.current?.selfId).toBe('host')
    expect(World.restore(saved.current!.replica.game).phase).toBe('playing')
  })

  it('reports the connections of the host to each guest and of a guest to the host', async () => {
    const hub = new LocalHub()
    const hostTransport = hub.connect('h')
    const guestTransport = hub.connect('a')
    const route = (peerId: string) => ({ peerId, hops: 1, direct: true, bytesSent: 10, bytesReceived: 20 })
    const host = play({ ...hostTransport, links: async () => [route('a'), route('stranger')] }, 'h', 'Host', 'host')
    const guest = play({ ...guestTransport, links: async () => [route('h'), route('a2')] }, 'a', 'Ann')
    await settle()
    expect(await host.session.links()).toEqual([{ ...route('a'), playerId: 'player-1' }])
    expect(await guest.session.links()).toEqual([{ ...route('h'), playerId: 'host' }])
  })

  it('names the host by its own player, also after a takeover', async () => {
    const { hub, second } = await startRound()
    hub.disconnect('h')
    await settle()
    await vi.advanceTimersByTimeAsync(HOST_GRACE_MS)
    await settle()
    await settle()
    const links = await second.session.links()
    expect(links.map((link) => link.playerId)).not.toContain('host')
  })

  it('keeps guests waiting with a count of the absence, then takes them back once the host resumes', async () => {
    const { hub, second, saved } = await startRound()
    hub.disconnect('a')
    hub.disconnect('h')
    await settle()
    await vi.advanceTimersByTimeAsync(HOST_GRACE_MS * 2)
    await settle()
    expect(second.state.current.error).toBe('hostLeft')
    expect(second.state.current.awaySince).toBeTypeOf('number')
    const id = second.state.current.snapshot!.selfId

    const resumed = play(hub.connect('h2'), 'h2', 'Host', saved.current!)
    await settle()
    await settle()
    expect(resumed.session.hosting).toBe(true)
    expect(second.state.current.error).toBeNull()
    expect(second.state.current.awaySince).toBeUndefined()
    expect(second.state.current.snapshot?.selfId).toBe(id)
    expect(second.state.current.snapshot?.phase).toBe('playing')
  })

  it('repeats the announcement of a resumed host to a guest that missed it', async () => {
    const { hub, second, saved } = await startRound()
    hub.disconnect('a')
    hub.disconnect('h')
    await settle()
    await vi.advanceTimersByTimeAsync(HOST_GRACE_MS * 2)
    await settle()

    const lossy = hub.connect('h2')
    const send = lossy.send
    let dropped = 0
    lossy.send = (message, target) => {
      if (message.type === 'host' && dropped < 2) return void dropped++
      return send(message, target)
    }
    play(lossy, 'h2', 'Host', saved.current!)
    await settle()
    expect(second.state.current.error).toBe('hostLeft')

    await vi.advanceTimersByTimeAsync(3000)
    await settle()
    expect(second.state.current.error).toBeNull()
    expect(second.state.current.snapshot?.phase).toBe('playing')
  })

  it('slows the updates of a guest whose snapshots stay undelivered', async () => {
    const hub = new LocalHub()
    const transport = hub.connect('h')
    const stuck: Transport = {
      ...transport,
      send: (message, target) => (message.type === 'snapshot' ? new Promise<void>(() => {}) : transport.send(message, target)),
    }
    const host = play(stuck, 'h', 'Host', 'host')
    play(hub.connect('a'), 'a', 'Ann')
    await settle()
    await vi.advanceTimersByTimeAsync(1500)
    for (let i = 0; i < 6; i++) {
      await vi.advanceTimersByTimeAsync(40)
      ticks.forEach((tick) => tick())
    }
    expect(host.session.sendRates()).toEqual([20])
  })
})

describe('saved game lifetime', () => {
  const game = (savedAt: number): SavedGame => ({ replica: { epoch: 0, game: {} as never, seats: [], joined: 0 }, selfId: 'host', savedAt })

  const storeOf = (kept: SavedGame | null): SavedGameStore & { cleared: string[] } => {
    const cleared: string[] = []
    return {
      cleared,
      save: async () => {},
      load: async () => kept,
      clear: async (code) => void cleared.push(code),
    }
  }

  it('returns a recent saved game', async () => {
    const recent = game(1000)
    await expect(loadSavedGame(storeOf(recent), 'ABC123', 2000)).resolves.toBe(recent)
  })

  it('drops a saved game older than a day', async () => {
    const store = storeOf(game(0))
    await expect(loadSavedGame(store, 'ABC123', SAVED_GAME_LIFETIME_MS + 1)).resolves.toBeNull()
    expect(store.cleared).toEqual(['ABC123'])
  })

  it('finds nothing when nothing was saved', async () => {
    await expect(loadSavedGame(storeOf(null), 'ABC123')).resolves.toBeNull()
  })
})
