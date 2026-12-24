import { describe, expect, it } from 'vitest'
import { EMERGENCY_COOLDOWN, OPENING_KILL_COOLDOWN, RESULT_SECONDS } from '../core/config'
import { stationText } from './codes'
import { GATHERING_SECONDS } from './limits'
import type { RealWorld } from './realWorld'
import {
  badgeOf,
  EMERGENCY,
  fateOf,
  gatherAndTalk,
  holdMeeting,
  idsOf,
  playing,
  reload,
  run,
  scan,
  scatterAgain,
} from './realWorld.fixture'

const NOTHING = { kind: 'nothing' }
const BUTTON = stationText(EMERGENCY)

const called = (players = 6, settings = {}): RealWorld => {
  const world = playing(players, settings)
  run(world, EMERGENCY_COOLDOWN)
  scan(world, 'p1', BUTTON)
  return world
}

describe('emergency button', () => {
  it('calls everyone, once per player and round, after its cooldown', () => {
    const world = playing(6)
    expect(scan(world, 'p1', BUTTON)).toEqual(NOTHING)
    run(world, EMERGENCY_COOLDOWN)
    expect(scan(world, 'p1', BUTTON)).toEqual({ kind: 'rang' })
    expect(world.snapshotFor('p2').call).toMatchObject({ caller: 'p1', body: null, room: 'Living room' })
    holdMeeting(world)
    scatterAgain(world)
    expect(scan(world, 'p2', BUTTON)).toEqual(NOTHING)
    run(world, EMERGENCY_COOLDOWN)
    expect(scan(world, 'p1', BUTTON)).toEqual(NOTHING)
    expect(scan(world, 'p2', BUTTON)).toEqual({ kind: 'rang' })
  })

  it('announces the dead nobody had found', () => {
    const world = playing(6)
    run(world, 30)
    const [killer] = idsOf(world, 'impostor')
    const [victim, witness] = idsOf(world, 'crewmate')
    scan(world, killer!, badgeOf(victim!))
    scan(world, witness!, BUTTON)
    expect(world.snapshotFor(witness!).call?.body).toBeNull()
    expect(fateOf(world, victim!)).toBe('ghost')
    expect(scan(world, victim!, BUTTON)).toEqual(NOTHING)
  })
})

describe('gathering', () => {
  it('ends as soon as every connected living player is there', () => {
    const world = called(4)
    world.disconnect('p3')
    ;['p0', 'p1'].forEach((id) => world.act(id, { kind: 'arrive' }))
    run(world, 1)
    expect(world.snapshotFor('p0')).toMatchObject({ phase: 'gathering', call: { arrived: 2, expected: 3, here: true } })
    world.act('p2', { kind: 'arrive' })
    run(world, 0.1)
    expect(world.snapshotFor('p0')).toMatchObject({ phase: 'meeting', meeting: { stage: 'discussion' } })
  })

  it('does not last longer than its time', () => {
    const world = called()
    run(world, GATHERING_SECONDS + 0.2)
    expect(world.phase).toBe('meeting')
  })
})

describe('meeting', () => {
  it('takes its times from the settings of the game', () => {
    const world = called(4, { discussionSeconds: 30, votingSeconds: 60 })
    run(world, GATHERING_SECONDS)
    expect(world.snapshotFor('p0').meeting?.seconds).toBeGreaterThan(28)
    run(world, 30)
    expect(world.snapshotFor('p0').meeting).toMatchObject({ stage: 'voting' })
    run(world, 60.5)
    expect(world.snapshotFor('p0').meeting).toMatchObject({ stage: 'result', result: { ejected: null } })
  })

  it('ejects the most voted player, then scatters and restarts the cooldowns', () => {
    const world = called()
    const [impostor] = idsOf(world, 'impostor')
    const [suspect] = idsOf(world, 'crewmate')
    holdMeeting(world, suspect)
    expect(fateOf(world, suspect!)).toBe('ghost')
    expect(world.snapshotFor(impostor!)).toMatchObject({
      phase: 'scatter',
      own: { killCooldown: OPENING_KILL_COOLDOWN },
      meeting: null,
      call: null,
    })
    scatterAgain(world)
    expect(world.phase).toBe('playing')
  })

  it('ejects nobody on a tie or when most skip', () => {
    const world = called(4)
    gatherAndTalk(world)
    world.act('p0', { kind: 'vote', target: 'p1' })
    world.act('p1', { kind: 'vote', target: 'p0' })
    world.act('p2', { kind: 'vote', target: null })
    world.act('p3', { kind: 'vote', target: null })
    run(world, 0.1)
    expect(world.snapshotFor('p0').meeting?.result).toMatchObject({ ejected: null })
    run(world, RESULT_SECONDS + 0.2)
    expect(['p0', 'p1', 'p2', 'p3'].map((id) => fateOf(world, id))).toEqual(Array(4).fill('alive'))
  })

  it('does not wait for the vote of an away player, nor takes one from a ghost', () => {
    const world = playing(6)
    run(world, 30)
    const [killer] = idsOf(world, 'impostor')
    const [victim, witness, away, ...others] = idsOf(world, 'crewmate')
    scan(world, killer!, badgeOf(victim!))
    scan(world, witness!, BUTTON)
    world.disconnect(away!)
    gatherAndTalk(world)
    world.act(victim!, { kind: 'vote', target: killer! })
    world.act(witness!, { kind: 'vote', target: victim! })
    expect(world.snapshotFor(witness!).meeting?.voted).toEqual([])
    ;[killer!, witness!, ...others].forEach((id) => world.act(id, { kind: 'vote', target: null }))
    run(world, 0.1)
    expect(world.snapshotFor(witness!).meeting?.stage).toBe('result')
  })

  it('has neither chat nor quick remark, and hides the votes until the result', () => {
    const world = called()
    gatherAndTalk(world)
    world.act('p1', { kind: 'vote', target: 'p2' })
    const { meeting } = world.snapshotFor('p3')
    expect(meeting).toMatchObject({ voted: ['p1'], result: null })
    expect(meeting).not.toHaveProperty('chat')
    expect(meeting).not.toHaveProperty('ballots')
  })

  it('resumes the gathering and the vote where they stood', () => {
    const world = called()
    world.act('p1', { kind: 'arrive' })
    expect(reload(world).snapshotFor('p1')).toEqual(world.snapshotFor('p1'))
    gatherAndTalk(world)
    world.act('p1', { kind: 'vote', target: 'p2' })
    const resumed = reload(world)
    expect(resumed.snapshotFor('p1')).toEqual(world.snapshotFor('p1'))
    ;['p0', 'p2', 'p3', 'p4', 'p5'].forEach((id) => resumed.act(id, { kind: 'vote', target: 'p2' }))
    run(resumed, 0.1)
    expect(resumed.snapshotFor('p1').meeting?.result?.ejected).toBe('p2')
  })
})
