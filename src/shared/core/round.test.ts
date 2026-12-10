import { describe, expect, it } from 'vitest'
import { OPENING_KILL_COOLDOWN, RESULT_SECONDS } from './config'
import { tally } from '../rules/meeting'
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

const voteAll = (world: World, voters: string[], target: string | null) =>
  voters.forEach((id) => world.act(id, { kind: 'vote', target }))

describe('tally', () => {
  it('ejects nobody on a tie or a majority of skips', () => {
    expect(tally(new Map([['a', 'b'], ['b', 'a']]))).toBeNull()
    expect(tally(new Map([['a', null], ['b', null], ['c', 'a']]))).toBeNull()
    expect(tally(new Map([['a', 'b'], ['c', 'b'], ['b', 'a']]))).toBe('b')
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
