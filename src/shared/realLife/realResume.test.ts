import { describe, expect, it } from 'vitest'
import { noChances } from '../roles/roles'
import { stationText } from './codes'
import type { RealWorld } from './realWorld'
import {
  badgeOf,
  COMMUNICATIONS,
  EMERGENCY,
  gatherAndTalk,
  holdMeeting,
  house,
  idsOf,
  playing,
  reload,
  run,
  scan,
} from './realWorld.fixture'

const begun = (): RealWorld => {
  const world = playing(7, { impostors: 1, communicationsSabotage: true, roles: { ...noChances(), poisoner: 100, bodyguard: 100 } })
  run(world, 16)
  return world
}

const impostorOf = (world: RealWorld): string => idsOf(world, 'impostor')[0]!
const guestOf = (world: RealWorld, index: number): string => idsOf(world, 'crewmate')[index]!

const called = (): RealWorld => {
  const world = begun()
  scan(world, guestOf(world, 0), stationText(EMERGENCY))
  return world
}

const SCENES: Record<string, () => RealWorld> = {
  lobby: () => house(5),
  reveal: () => {
    const world = house(5)
    world.start()
    run(world, 3)
    return world
  },
  scatter: () => {
    const world = house(5)
    world.start()
    run(world, 20)
    return world
  },
  'tasks with a window open': () => {
    const world = begun()
    const worker = guestOf(world, 1)
    scan(world, worker, stationText(world.snapshotFor(worker).own!.tasks[0]!.station!))
    return world
  },
  'poison and boiler': () => {
    const world = begun()
    scan(world, impostorOf(world), badgeOf(guestOf(world, 2)))
    world.act(impostorOf(world), { kind: 'sabotage', sabotage: 'boiler' })
    return world
  },
  communications: () => {
    const world = begun()
    world.act(impostorOf(world), { kind: 'sabotage', sabotage: 'communications' })
    scan(world, guestOf(world, 1), badgeOf(guestOf(world, 2)))
    return world
  },
  'body found': () => {
    const world = begun()
    scan(world, impostorOf(world), badgeOf(guestOf(world, 2)))
    run(world, 21)
    scan(world, guestOf(world, 1), badgeOf(guestOf(world, 2)))
    return world
  },
  gathering: called,
  discussion: () => {
    const world = called()
    world.snapshotFor('p0').roster.forEach(({ id }) => world.act(id, { kind: 'arrive' }))
    run(world, 2)
    return world
  },
  vote: () => {
    const world = called()
    gatherAndTalk(world)
    world.act('p1', { kind: 'vote', target: 'p2' })
    return world
  },
  pause: () => {
    const world = begun()
    world.act('p1', { kind: 'pause' })
    return world
  },
  end: () => {
    const world = called()
    holdMeeting(world, impostorOf(world))
    return world
  },
}

const views = (world: RealWorld) => world.snapshotFor('p0').roster.map(({ id }) => world.snapshotFor(id))

// Whatever its host knows, the screen of a device without a place can be seen by everyone.
describe('the snapshot of a device without a place', () => {
  it.each(Object.entries(SCENES))('tells no role, task nor fate during: %s', (name, scene) => {
    const world = scene()
    const snapshot = world.snapshotFor('host')
    const { roster, phase, seconds, pause } = world.snapshotFor('p0')
    expect(snapshot).toMatchObject({ own: null, open: null, found: null, call: null, meeting: null, scan: null, progress: 0 })
    expect(snapshot).toMatchObject({ phase, pause, roster: roster.map((player) => ({ ...player, dead: false })) })
    expect(snapshot.outcome?.summary.players ?? []).toEqual([])
    if (name !== 'discussion' && name !== 'vote') expect(snapshot.seconds).toBe(seconds)
    if (phase === 'meeting') expect(snapshot.seconds).toBe(world.snapshotFor('p0').meeting?.seconds)
  })

  it('hides a death that the players know of', () => {
    const world = called()
    const ejected = guestOf(world, 1)
    holdMeeting(world, ejected)
    expect(world.snapshotFor('p0').roster.find(({ id }) => id === ejected)?.dead).toBe(true)
    expect(world.snapshotFor('host').roster.some(({ dead }) => dead)).toBe(false)
  })
})

describe('a real-life game taken over by another host', () => {
  it.each(Object.entries(SCENES))('goes on identically from: %s', (_, scene) => {
    const world = scene()
    const resumed = reload(world)
    expect(views(resumed)).toEqual(views(world))
    for (let i = 0; i < 6; i++) {
      run(world, 5)
      run(resumed, 5)
      expect(views(resumed)).toEqual(views(world))
    }
  })

  it('still knows the codes once the communications are cut', () => {
    const resumed = reload(SCENES.communications!())
    expect(scan(resumed, 'p1', stationText(COMMUNICATIONS))).toEqual({ kind: 'repaired' })
  })

  it('gives a player who was away their role, tasks and badge back', () => {
    const world = begun()
    const before = world.snapshotFor('p3')
    world.disconnect('p3')
    const resumed = reload(world)
    expect(resumed.snapshotFor('p0').roster[3]).toMatchObject({ connected: false, badge: 4 })
    resumed.reconnect('p3')
    expect(resumed.snapshotFor('p3')).toEqual(before)
  })
})
