import { describe, expect, it } from 'vitest'
import { noChances } from '../roles/roles'
import { stationText } from './codes'
import type { RealWorld } from './realWorld'
import {
  BOILER_A,
  badgeOf,
  EMERGENCY,
  fateOf,
  gatherAndTalk,
  holdMeeting,
  house,
  idsOf,
  playing,
  reload,
  run,
  scan,
  scatterAgain,
} from './realWorld.fixture'

const HOUR = 3600

const pause = (world: RealWorld, id: string): void => world.act(id, { kind: 'pause' })

describe('pause of a real-life round', () => {
  it('freezes every countdown, and tells everyone who asked', () => {
    const world = playing(6, { roles: { ...noChances(), poisoner: 100 } })
    run(world, 16)
    const [impostor] = idsOf(world, 'impostor')
    const [victim, asking] = idsOf(world, 'crewmate')
    world.act(impostor!, { kind: 'sabotage', sabotage: 'boiler' })
    scan(world, impostor!, badgeOf(victim!))
    pause(world, asking!)
    const before = world.snapshotFor(victim!)
    expect(before.pause).toEqual({ by: asking })
    run(world, HOUR / 10)
    expect(world.snapshotFor(victim!)).toEqual(before)
    expect(world.snapshotFor(impostor!).own).toMatchObject({ killCooldown: 30 })
  })

  it('refuses every action, a scan with the usual message', () => {
    const world = playing(6)
    run(world, 16)
    const [impostor] = idsOf(world, 'impostor')
    const [victim, asking] = idsOf(world, 'crewmate')
    const task = world.snapshotFor(victim!).own!.tasks[0]!
    scan(world, victim!, stationText(task.station!))
    pause(world, asking!)
    expect(world.snapshotFor(victim!).open).toBeNull()
    world.act(victim!, { kind: 'completeTask', id: task.id })
    world.act(impostor!, { kind: 'sabotage', sabotage: 'boiler' })
    expect(scan(world, impostor!, badgeOf(victim!))).toEqual({ kind: 'nothing' })
    expect(scan(world, asking!, stationText(EMERGENCY))).toEqual({ kind: 'nothing' })
    expect(scan(world, asking!, stationText(BOILER_A))).toEqual({ kind: 'nothing' })
    expect(world.snapshotFor(victim!)).toMatchObject({ phase: 'playing', progress: 0, sabotage: null, own: { fate: 'alive' } })
  })

  it('resumes with a new scatter, the cooldowns where they stood', () => {
    const world = playing(6)
    run(world, 16)
    const [impostor] = idsOf(world, 'impostor')
    const [victim, asking] = idsOf(world, 'crewmate')
    scan(world, impostor!, badgeOf(victim!))
    run(world, 5)
    const { killCooldown } = world.snapshotFor(impostor!).own!
    pause(world, asking!)
    world.resume()
    expect(world.snapshotFor(impostor!)).toMatchObject({ phase: 'scatter', pause: null, own: { killCooldown } })
    expect(world.snapshotFor(impostor!).seconds).toBe(world.settings.scatterSeconds)
    scatterAgain(world)
    expect(world.phase).toBe('playing')
  })

  it('resumes a meeting where it stood', () => {
    const world = playing(6)
    run(world, 16)
    const [first, second] = idsOf(world, 'crewmate')
    scan(world, first!, stationText(EMERGENCY))
    gatherAndTalk(world)
    world.act(first!, { kind: 'vote', target: null })
    pause(world, second!)
    world.act(second!, { kind: 'vote', target: null })
    const before = world.snapshotFor(second!).meeting
    run(world, 60)
    world.resume()
    expect(world.snapshotFor(second!)).toMatchObject({ phase: 'meeting', meeting: { ...before, voted: [first] } })
  })

  it('can be asked by a ghost, but not in the lobby', () => {
    const world = house(6)
    pause(world, 'p1')
    expect(world.snapshotFor('p1').pause).toBeNull()

    const round = playing(6)
    run(round, 16)
    const [caller, ghost] = idsOf(round, 'crewmate')
    scan(round, caller!, stationText(EMERGENCY))
    holdMeeting(round, ghost)
    expect(fateOf(round, ghost!)).toBe('ghost')
    pause(round, ghost!)
    expect(round.snapshotFor(caller!).pause).toEqual({ by: ghost })
    pause(round, caller!)
    expect(round.snapshotFor(caller!).pause).toEqual({ by: ghost })
  })

  it('goes on after a change of host, and ends with the round', () => {
    const world = playing(6)
    pause(world, 'p2')
    const resumed = reload(world)
    run(resumed, 60)
    expect(resumed.snapshotFor('p1')).toEqual(world.snapshotFor('p1'))
    resumed.resume()
    expect(resumed.phase).toBe('scatter')
    pause(resumed, 'p2')
    resumed.backToLobby()
    expect(resumed.snapshotFor('p1')).toMatchObject({ phase: 'lobby', pause: null })
  })
})
