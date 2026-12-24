import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { RealSnapshot } from '../shared/realLife/types'
import { asRealSession, loadRealLife } from './gameModes'
import { GameSession } from './gameSession'
import type { RealSessionState } from './realProtocol'
import { HOST_GRACE_MS, LocalHub, type SavedGame } from './session'

vi.mock('@micoli/p2p-game/ticker', () => ({
  startTicker: (intervalMs: number, onTick: () => void) => {
    const timer = setInterval(onTick, intervalMs)
    return () => clearInterval(timer)
  },
}))

vi.mock('@micoli/p2p-game/replicaPacking', () => ({
  packReplica: async (replica: unknown) => JSON.stringify(replica),
  unpackReplica: async (packed: string) => JSON.parse(packed),
}))

const wait = (ms: number) => vi.advanceTimersByTimeAsync(ms)

const follow = (session: GameSession) => {
  const seen: { state: RealSessionState } = { state: { snapshot: null, error: null } }
  asRealSession(session).subscribe((state) => (seen.state = state))
  return { session, seen, snapshot: () => seen.state.snapshot as RealSnapshot }
}

const arrivalOf = (name: string) => ({ name, token: `${name}-token` })

describe('sessions of a real-life game', () => {
  let open: GameSession[] = []
  let saved: SavedGame | null = null

  const keep = (session: GameSession) => {
    open.push(session)
    return follow(session)
  }

  const hostOf = (hub: LocalHub) =>
    keep(
      GameSession.host(
        hub.connect('host'),
        arrivalOf('Host'),
        (replica, selfId) => (saved = structuredClone({ replica, selfId, savedAt: 0 })),
        'real',
      ),
    )
  const joinAs = (hub: LocalHub, name: string, peer = name) => keep(GameSession.join(hub.connect(peer), arrivalOf(name)))

  beforeEach(async () => {
    await loadRealLife()
    vi.useFakeTimers()
  })
  afterEach(() => {
    open.forEach((session) => void session.leave())
    open = []
    vi.useRealTimers()
  })

  it('tells a guest which game it is with an ordinary invite', async () => {
    const hub = new LocalHub()
    hostOf(hub)
    const guest = joinAs(hub, 'Ann')
    await wait(500)
    expect(guest.snapshot()).toMatchObject({ mode: 'real', phase: 'lobby' })
    expect(guest.snapshot().roster.map(({ name }) => name)).toEqual(['Host', 'Ann'])
  })

  it('gives a place back from another device', async () => {
    const hub = new LocalHub()
    hostOf(hub)
    joinAs(hub, 'Ann')
    await wait(500)
    const again = joinAs(hub, 'Ann', 'other-phone')
    await wait(500)
    expect(again.snapshot().roster).toHaveLength(2)
    expect(again.snapshot().selfId).toBe('player-1')
  })

  it('goes on with the successor, who can still run it', async () => {
    const hub = new LocalHub()
    hostOf(hub)
    const ann = joinAs(hub, 'Ann')
    const bob = joinAs(hub, 'Bob')
    await wait(1000)
    hub.disconnect('host')
    await wait(HOST_GRACE_MS + 3000)
    expect(ann.session.hosting).toBe(true)
    expect(bob.snapshot()).toMatchObject({ mode: 'real', host: 'player-1' })
    expect(bob.snapshot().roster.map(({ connected }) => connected)).toEqual([false, true, true])
    asRealSession(ann.session).controls?.remove('host')
    await wait(500)
    expect(bob.snapshot().roster).toHaveLength(2)
  })

  it('resumes a saved real-life game with everyone else away', async () => {
    const hub = new LocalHub()
    hostOf(hub)
    joinAs(hub, 'Ann')
    await wait(1000)
    const resumed = keep(GameSession.resume(new LocalHub().connect('host'), arrivalOf('Host'), saved!))
    await wait(500)
    expect(resumed.snapshot()).toMatchObject({ mode: 'real', host: 'host' })
    expect(resumed.snapshot().roster.map(({ connected }) => connected)).toEqual([true, false])
  })
})
