import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { BADGES, badgeText } from '../shared/realLife/codes'
import { REVEAL_SECONDS } from '../shared/realLife/limits'
import { HOUSE } from '../shared/realLife/realWorld.fixture'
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

  const hostOf = (hub: LocalHub, seatless = false) =>
    keep(
      GameSession.host(
        hub.connect('host'),
        { ...arrivalOf('Host'), ...(seatless ? { seatless } : {}) },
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

  // Host, Ann, Bob, Cid and Dan, badges on, once the scatter is over.
  const startRound = async (hub: LocalHub) => {
    const host = hostOf(hub)
    const guests = ['Ann', 'Bob', 'Cid', 'Dan'].map((name) => joinAs(hub, name))
    await wait(500)
    const session = asRealSession(host.session)
    Object.entries(HOUSE).forEach(([station, entry]) => session.act({ kind: 'survey', station, entry }))
    ;[host, ...guests].forEach(({ session }, i) => asRealSession(session).act({ kind: 'scan', text: badgeText(BADGES[i]!) }))
    await wait(1500)
    session.controls!.configure({ scatterSeconds: 15 })
    session.controls!.start()
    await wait((REVEAL_SECONDS + 16) * 1000)
    return { host, guests }
  }

  it('keeps the roles, tasks and badges of a round when the host disappears', async () => {
    const hub = new LocalHub()
    const { guests } = await startRound(hub)
    const before = guests.map((guest) => guest.snapshot())
    expect(before[0]).toMatchObject({ phase: 'playing', successor: 'player-1' })
    hub.disconnect('host')
    await wait(HOST_GRACE_MS + 3000)
    guests.forEach((guest, i) => {
      const { phase, own, roster } = guest.snapshot()
      expect(phase).toBe('playing')
      expect(own).toMatchObject({ role: before[i]!.own!.role, tasks: before[i]!.own!.tasks })
      expect(roster.map(({ badge }) => badge)).toEqual([1, 2, 3, 4, 5])
    })
    expect(guests[1]!.snapshot().mechanics).toEqual(before[1]!.mechanics)
  })

  it('gives the role, tasks and badge of a dead phone back to another one', async () => {
    const hub = new LocalHub()
    const { host, guests } = await startRound(hub)
    const { own, selfId } = guests[1]!.snapshot()
    hub.disconnect('Bob')
    await wait(HOST_GRACE_MS + 3000)
    expect(host.snapshot().roster.find(({ id }) => id === selfId)).toMatchObject({ connected: false, badge: 3 })
    const again = joinAs(hub, 'Bob', 'other-phone')
    await wait(500)
    expect(again.snapshot()).toMatchObject({ selfId, phase: 'playing', own: { role: own!.role, tasks: own!.tasks } })
  })

  it('is run by a device without a place, until a player takes over', async () => {
    const hub = new LocalHub()
    const host = hostOf(hub, true)
    const guests = ['Ann', 'Bob', 'Cid', 'Dan'].map((name) => joinAs(hub, name))
    await wait(500)
    expect(host.snapshot()).toMatchObject({ selfId: 'host', surveyor: null, successor: 'player-1' })
    expect(host.snapshot().roster.map(({ name }) => name)).toEqual(['Ann', 'Bob', 'Cid', 'Dan'])

    const controls = asRealSession(host.session).controls!
    controls.nameSurveyor('player-1')
    Object.entries(HOUSE).forEach(([station, entry]) => asRealSession(guests[0]!.session).act({ kind: 'survey', station, entry }))
    guests.forEach(({ session }, i) => asRealSession(session).act({ kind: 'scan', text: badgeText(BADGES[i]!) }))
    await wait(1500)
    controls.configure({ scatterSeconds: 15 })
    expect(host.snapshot().roster.map(({ badge }) => badge)).toEqual([1, 2, 3, 4])
    controls.start()
    await wait((REVEAL_SECONDS + 16) * 1000)
    expect(host.snapshot()).toMatchObject({ phase: 'playing', own: null })
    controls.pause()
    await wait(500)
    expect(guests[2]!.snapshot().pause).toEqual({ by: null })
    controls.resume()
    await wait(16_000)
    const { own } = guests[1]!.snapshot()

    hub.disconnect('host')
    await wait(HOST_GRACE_MS + 3000)
    expect(guests[0]!.session.hosting).toBe(true)
    expect(guests[0]!.snapshot()).toMatchObject({ phase: 'playing', host: 'player-1', own: { fate: 'alive' } })
    expect(guests[1]!.snapshot().own).toMatchObject({ role: own!.role, tasks: own!.tasks })

    const back = joinAs(hub, 'Host', 'host-again')
    await wait(1000)
    expect(back.session.hosting).toBe(false)
    expect(back.snapshot()).toMatchObject({ selfId: 'host', host: 'player-1', phase: 'playing', own: null })
    expect(back.snapshot().roster).toHaveLength(4)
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
