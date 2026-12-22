import { describe, expect, it } from 'vitest'
import { DEFAULT_BUILDING } from '../building/building'
import { spots } from '../building/locate'
import { tally } from '../rules/meeting'
import { BOILER_SECONDS, OPENING_KILL_COOLDOWN, OPENING_SABOTAGE_COOLDOWN, REJOIN_SECONDS, RESULT_SECONDS } from './config'
import { World } from './world'

const IDS = ['a', 'b', 'c', 'd', 'e']

const run = (world: World, seconds: number) => {
  for (let i = 0; i < Math.ceil(seconds * 10); i++) world.step(0.1)
}

// "a" is the impostor; everyone starts on the spawn circle, too far apart to kill.
const startRound = () => {
  const world = new World()
  IDS.forEach((id) => world.add(id, id))
  world.forcedRoles.set('a', 'impostor')
  world.configure({ discussionSeconds: 0, votingSeconds: 30 })
  world.start()
  return world
}

const walkTo = (world: World, id: string, targetId: string) => {
  for (let i = 0; i < 100; i++) {
    const { players } = world.snapshotFor(targetId)
    const self = world.snapshotFor(id).players.find((p) => p.id === id)!
    const target = players.find((p) => p.id === targetId)!
    if (Math.hypot(target.x - self.x, target.y - self.y) < 1) break
    world.setInput(id, { x: target.x - self.x, y: target.y - self.y })
    world.step(0.05)
  }
  world.setInput(id, { x: 0, y: 0 })
}

const killB = (world: World) => {
  run(world, OPENING_KILL_COOLDOWN)
  walkTo(world, 'a', 'b')
  world.act('a', { kind: 'kill' })
}

const voteAll = (world: World, voters: string[], target: string | null) => voters.forEach((id) => world.act(id, { kind: 'vote', target }))

describe('tally', () => {
  it('ejects nobody on a tie or a majority of skips', () => {
    expect(
      tally(
        new Map([
          ['a', 'b'],
          ['b', 'a'],
        ]),
      ),
    ).toBeNull()
    expect(
      tally(
        new Map([
          ['a', null],
          ['b', null],
          ['c', 'a'],
        ]),
      ),
    ).toBeNull()
    expect(
      tally(
        new Map([
          ['a', 'b'],
          ['c', 'b'],
          ['b', 'a'],
        ]),
      ),
    ).toBe('b')
  })
})

describe('round', () => {
  it('needs four players', () => {
    const world = new World()
    ;['a', 'b', 'c'].forEach((id) => world.add(id, id))
    world.start()
    expect(world.phase).toBe('lobby')
  })

  it('tells nobody else who the impostor is', () => {
    const world = startRound()
    expect(world.snapshotFor('a').role).toBe('impostor')
    const other = world.snapshotFor('b')
    expect(other.role).toBe('crewmate')
    expect(other.partners).toEqual([])
    expect(other.roles).toBeNull()
  })

  it('kills after the cooldown and hides the death until a meeting', () => {
    const world = startRound()
    walkTo(world, 'a', 'b')
    world.act('a', { kind: 'kill' })
    expect(world.snapshotFor('b').alive).toBe(true)
    killB(world)
    expect(world.snapshotFor('b').alive).toBe(false)
    expect(world.snapshotFor('c').roster.find((p) => p.id === 'b')!.dead).toBe(false)
    world.act('a', { kind: 'report' })
    expect(world.phase).toBe('meeting')
    expect(world.snapshotFor('c').roster.find((p) => p.id === 'b')!.dead).toBe(true)
  })

  it('keeps votes secret and dead chat private', () => {
    const world = startRound()
    killB(world)
    world.act('a', { kind: 'report' })
    world.act('b', { kind: 'chat', text: 'it was a' })
    world.act('c', { kind: 'vote', target: 'a' })
    const meeting = world.snapshotFor('d').meeting!
    expect(meeting.chat).toEqual([])
    expect(meeting.result).toBeNull()
    expect(meeting.voted).toEqual(['c'])
    expect(meeting.ownVote).toBeUndefined()
    expect(world.snapshotFor('b').meeting!.chat).toEqual([{ from: 'b', text: 'it was a', ghost: true }])
  })

  it('posts quick remarks that name a living player, from the living only', () => {
    const world = startRound()
    killB(world)
    world.act('a', { kind: 'report' })
    world.act('c', { kind: 'remark', remark: 'suspect', about: 'a' })
    world.act('c', { kind: 'remark', remark: 'nearBody', about: 'b' })
    world.act('c', { kind: 'remark', remark: 'sawKill', about: 'a' })
    world.act('c', { kind: 'remark', remark: 'noIdea', about: 'a' })
    world.act('b', { kind: 'remark', remark: 'suspect', about: 'a' })
    expect(world.snapshotFor('d').meeting!.chat).toEqual([
      { from: 'c', remark: 'suspect', about: 'a' },
      { from: 'c', remark: 'sawKill', about: 'a' },
      { from: 'c', remark: 'noIdea', about: null },
    ])
  })

  it('posts alibis and contradictions about places of the building only', () => {
    const world = startRound()
    killB(world)
    world.act('a', { kind: 'report' })
    const [library, kitchen] = spots(DEFAULT_BUILDING)
    world.act('c', { kind: 'remark', remark: 'alibi', about: 'd', spot: library })
    world.act('d', { kind: 'remark', remark: 'alibi', about: 'd', spot: library })
    world.act('e', { kind: 'remark', remark: 'alibi', about: null, spot: { room: 'nowhere' } })
    world.act('e', { kind: 'remark', remark: 'contradiction', about: null, spot: kitchen })
    world.act('e', { kind: 'remark', remark: 'contradiction', about: 'c', spot: kitchen })
    expect(world.snapshotFor('d').meeting!.chat).toEqual([
      { from: 'c', remark: 'alibi', about: 'd', spot: library },
      { from: 'e', remark: 'contradiction', about: 'c', spot: kitchen },
    ])
  })

  it('posts a contradiction without a place when the speaker cannot remember it', () => {
    const world = startRound()
    killB(world)
    world.act('a', { kind: 'report' })
    world.act('e', { kind: 'remark', remark: 'contradiction', about: 'c' })
    world.act('d', { kind: 'remark', remark: 'contradiction', about: 'c', spot: { room: 'nowhere' } })
    expect(world.snapshotFor('d').meeting!.chat).toEqual([{ from: 'e', remark: 'contradiction', about: 'c' }])
  })

  it('gives the crew the win when the impostor is ejected', () => {
    const world = startRound()
    killB(world)
    world.act('a', { kind: 'report' })
    voteAll(world, ['a', 'c', 'd', 'e'], 'a')
    run(world, RESULT_SECONDS + 1)
    expect(world.phase).toBe('ended')
    expect(world.snapshotFor('c').winner).toBe('crewmate')
    expect(world.snapshotFor('c').roles!.a).toBe('impostor')
  })

  it('gives the impostor the win when crewmates are no more numerous', () => {
    const world = startRound()
    killB(world)
    world.act('a', { kind: 'report' })
    voteAll(world, ['a', 'c', 'd', 'e'], 'c')
    run(world, RESULT_SECONDS + 1)
    run(world, 31)
    walkTo(world, 'a', 'd')
    world.act('a', { kind: 'kill' })
    expect(world.snapshotFor('a').winner).toBe('impostor')
  })

  it('keeps the round summary secret until the end', () => {
    const world = startRound()
    killB(world)
    expect(world.snapshotFor('a').summary).toBeNull()
  })

  it('sums up an ejection win with the fate of each player', () => {
    const world = startRound()
    killB(world)
    world.act('a', { kind: 'report' })
    voteAll(world, ['a', 'c', 'd', 'e'], 'a')
    run(world, RESULT_SECONDS + 1)
    const summary = world.snapshotFor('c').summary!
    expect(summary.cause).toBe('ejection')
    expect(summary.duration).toBeGreaterThan(OPENING_KILL_COOLDOWN)
    const of = (id: string) => summary.players.find((p) => p.id === id)!
    expect(of('a')).toMatchObject({ role: 'impostor', fate: 'ejected', kills: 1, votes: 1, distance: expect.any(Number) })
    expect(of('a').distance).toBeGreaterThan(0)
    expect(of('b')).toMatchObject({ role: 'crewmate', fate: 'killed', killer: 'a', votes: 0 })
    expect(of('c')).toMatchObject({ fate: 'survived', rightVotes: 1, survival: summary.duration })
    expect(of('a').meetings).toBe(1)
  })

  it('sums up a parity win', () => {
    const world = startRound()
    killB(world)
    world.act('a', { kind: 'report' })
    voteAll(world, ['a', 'c', 'd', 'e'], 'c')
    run(world, RESULT_SECONDS + 1)
    run(world, 31)
    walkTo(world, 'a', 'd')
    world.act('a', { kind: 'kill' })
    expect(world.snapshotFor('a').summary!.cause).toBe('parity')
  })

  it('sums up the desertion of the last impostor', () => {
    const world = startRound()
    world.disconnect('a')
    run(world, REJOIN_SECONDS + 1)
    const summary = world.snapshotFor('b').summary!
    expect(world.snapshotFor('b').winner).toBe('crewmate')
    expect(summary.cause).toBe('desertion')
    expect(summary.players.find((p) => p.id === 'a')).toMatchObject({ fate: 'deserted', role: 'impostor' })
  })

  it('sums up players under the name they last took', () => {
    const world = startRound()
    world.act('b', { kind: 'rename', name: 'during' })
    world.disconnect('a')
    run(world, REJOIN_SECONDS + 1)
    const nameOf = (id: string) => world.snapshotFor('c').summary!.players.find((p) => p.id === id)!.name
    expect(nameOf('b')).toBe('during')
    world.act('c', { kind: 'rename', name: 'after' })
    expect(nameOf('c')).toBe('after')
  })

  it('sums up a boiler explosion', () => {
    const world = startRound()
    run(world, OPENING_SABOTAGE_COOLDOWN + 1)
    world.act('a', { kind: 'sabotage', target: 'boiler' })
    run(world, BOILER_SECONDS + 1)
    const summary = world.snapshotFor('b').summary!
    expect(summary.cause).toBe('boiler')
    expect(summary.players.find((p) => p.id === 'a')!.sabotages).toBe(1)
  })

  it('lets bots play a round to its end', () => {
    let seed = 1
    const world = new World(() => (seed = (seed * 48271) % 2147483647) / 2147483647)
    for (let i = 0; i < 4; i++) world.addBot()
    world.configure({ discussionSeconds: 15, votingSeconds: 30, killCooldown: 10 })
    world.start()
    for (let i = 0; i < 20000 && world.phase !== 'ended'; i++) world.step(0.1)
    expect(world.phase).toBe('ended')
  })
})
