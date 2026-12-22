import { describe, expect, it } from 'vitest'
import { CHAT_HISTORY } from './config'
import type { Player } from './player'
import type { Settings } from './settings'
import { World } from './world'

const playersOf = (world: World) => (world as unknown as { players: Map<string, Player> }).players

const startRound = (changes: Partial<Settings> = {}) => {
  const world = new World(() => 0.5)
  for (const id of ['ann', 'bob', 'cat', 'dan', 'eve', 'fay', 'gus', 'hal']) world.add(id, id)
  world.forcedRoles.set('dan', 'impostor')
  world.configure({ impostors: 1, killCooldown: 10, ...changes })
  world.start()
  return world
}

const run = (world: World, seconds: number) => {
  for (let i = 0; i < seconds * 10; i++) world.step(0.1)
}

const kill = (world: World, id: string) => {
  const players = playersOf(world)
  players.get('dan')!.killCooldown = 0
  players.forEach((player) => Object.assign(player, world.building.spawn))
  const { x, y } = world.building.spawn
  players.forEach((player) => player.id !== id && player.id !== 'dan' && Object.assign(player, { x: x + 50, y }))
  world.act('dan', { kind: 'kill' })
  expect(players.get(id)!.alive).toBe(false)
}

const throughTheWire = (world: World) => World.restore(JSON.parse(JSON.stringify(world.save())))

const texts = (world: World, id: string) => world.snapshotFor(id).ghostChat?.lines.map((line) => 'text' in line && line.text)

describe('ghost chat', () => {
  it('opens between meetings for ghosts and waiting players only', () => {
    const world = startRound()
    kill(world, 'ann')
    world.add('late', 'late')
    world.act('ann', { kind: 'chat', text: ' boo ' })
    world.act('late', { kind: 'chat', text: 'hello' })
    world.act('bob', { kind: 'chat', text: 'can you hear me?' })
    expect(texts(world, 'ann')).toEqual(['boo', 'hello'])
    expect(texts(world, 'late')).toEqual(['boo', 'hello'])
    expect(world.snapshotFor('bob').ghostChat).toBeNull()
    expect(world.snapshotFor('ann').roster.map(({ id }) => id)).toContain('late')
    expect(world.snapshotFor('bob').roster.map(({ id }) => id)).not.toContain('late')
  })

  it('carries on in a meeting, in the order things were said, and shows a new ghost the whole thread', () => {
    const world = startRound()
    kill(world, 'ann')
    world.act('ann', { kind: 'chat', text: 'before' })
    world.act('dan', { kind: 'report' })
    run(world, 1)
    world.act('bob', { kind: 'chat', text: 'where?' })
    run(world, 1)
    world.act('ann', { kind: 'chat', text: 'during' })
    run(world, 1)
    world.act('cat', { kind: 'chat', text: 'kitchen' })
    const said = (id: string) => world.snapshotFor(id).meeting!.chat.map((line) => 'text' in line && line.text)
    expect(said('ann')).toEqual(['before', 'where?', 'during', 'kitchen'])
    expect(said('bob')).toEqual(['where?', 'kitchen'])
    run(world, 200)
    kill(world, 'bob')
    expect(texts(world, 'bob')).toEqual(['before', 'during'])
  })

  it('keeps the last messages but counts them all, and starts afresh each round', () => {
    const world = startRound()
    kill(world, 'ann')
    for (let i = 0; i < CHAT_HISTORY + 5; i++) world.act('ann', { kind: 'chat', text: `${i}` })
    expect(world.snapshotFor('ann').ghostChat).toMatchObject({ total: CHAT_HISTORY + 5 })
    expect(texts(world, 'ann')).toHaveLength(CHAT_HISTORY)
    world.backToLobby()
    world.act('ann', { kind: 'chat', text: 'lobby' })
    world.start()
    kill(world, 'ann')
    expect(world.snapshotFor('ann').ghostChat).toEqual({ total: 0, lines: [] })
  })

  it('survives a host migration and a game saved without it', () => {
    const world = startRound()
    kill(world, 'ann')
    world.act('ann', { kind: 'chat', text: 'boo' })
    expect(texts(throughTheWire(world), 'ann')).toEqual(['boo'])
    const save = JSON.parse(JSON.stringify(world.save()))
    delete save.state.$fields.ghostChat
    const older = World.restore(save)
    older.act('ann', { kind: 'chat', text: 'again' })
    expect(texts(older, 'ann')).toEqual(['again'])
  })
})

describe('follow', () => {
  const step = (world: World) => world.step(0.1)
  const following = (world: World, id = 'ann') => world.snapshotFor(id).following

  it('centres a ghost on a living player, hidden or not, without moving the ghost', () => {
    const world = startRound()
    kill(world, 'ann')
    const { x, y } = playersOf(world).get('ann')!
    world.act('ann', { kind: 'follow', target: 'bob' })
    const bob = Object.assign(playersOf(world).get('bob')!, { x: 12, y: 9, vent: world.building.vents[0]! })
    step(world)
    expect(following(world)).toBe('bob')
    expect(world.snapshotFor('ann').viewpoint).toEqual({ x: bob.x, y: bob.y })
    expect(playersOf(world).get('ann')).toMatchObject({ x, y })
    expect(following(world, 'bob')).toBeNull()
  })

  it('is refused to the living, to waiting players and towards the dead', () => {
    const world = startRound()
    kill(world, 'ann')
    world.add('late', 'late')
    world.act('bob', { kind: 'follow', target: 'cat' })
    world.act('late', { kind: 'follow', target: 'cat' })
    world.act('ann', { kind: 'follow', target: 'late' })
    expect(following(world, 'bob')).toBeNull()
    expect(following(world, 'late')).toBeNull()
    expect(following(world)).toBeNull()
  })

  it('stops when the ghost moves and when a meeting is called', () => {
    const world = startRound()
    kill(world, 'ann')
    world.act('ann', { kind: 'follow', target: 'bob' })
    world.setInput('ann', { x: 0, y: 0 })
    expect(following(world)).toBe('bob')
    world.setInput('ann', { x: 1, y: 0 })
    expect(following(world)).toBeNull()
    world.act('ann', { kind: 'follow', target: 'bob' })
    world.act('dan', { kind: 'report' })
    expect(world.phase).toBe('meeting')
    expect(following(world)).toBeNull()
  })

  it('holds the view for 3 s where the followed player died', () => {
    const world = startRound()
    kill(world, 'ann')
    world.act('ann', { kind: 'follow', target: 'bob' })
    kill(world, 'bob')
    const place = world.snapshotFor('ann').viewpoint
    Object.assign(playersOf(world).get('bob')!, { x: 1, y: 1 })
    run(world, 2)
    expect(world.snapshotFor('ann').viewpoint).toEqual(place)
    run(world, 2)
    expect(following(world)).toBeNull()
  })

  it('lets the ghost hear the living around the followed player', () => {
    const world = startRound()
    kill(world, 'ann')
    for (const id of ['ann', 'bob', 'cat']) world.act(id, { kind: 'voice', enabled: true })
    const { x, y } = world.building.spawn
    Object.assign(playersOf(world).get('ann')!, { x: x + 100, y })
    Object.assign(playersOf(world).get('bob')!, { x, y })
    expect(world.hearing().get('ann')?.has('bob')).toBe(false)
    world.act('ann', { kind: 'follow', target: 'bob' })
    expect(world.hearing().get('ann')?.get('bob')).toBe(1)
    expect(world.hearing().get('bob')?.has('ann')).toBe(false)
  })

  it('survives a host migration', () => {
    const world = startRound()
    kill(world, 'ann')
    world.act('ann', { kind: 'follow', target: 'bob' })
    expect(following(throughTheWire(world))).toBe('bob')
  })
})

describe('predictions', () => {
  const predictionOf = (world: World, id = 'ann') => world.snapshotFor(id).predictions?.ann
  const right = (world: World) => {
    const { entries } = (world as unknown as { record: { entries: Map<string, { rightPredictions: number }> } }).record
    return entries.get('ann')!.rightPredictions
  }
  const hold = (world: World, seconds: number) => {
    playersOf(world).forEach((player) => player.id !== 'dan' && Object.assign(player, { emergencies: 0 }))
    run(world, seconds)
  }

  it('is made by human ghosts, seen by ghosts and waiting players, and never by the living', () => {
    const world = startRound()
    kill(world, 'ann')
    world.add('late', 'late')
    world.act('ann', { kind: 'predict', about: 'victim', target: 'bob' })
    world.act('ann', { kind: 'predict', about: 'ejected', target: null })
    world.act('cat', { kind: 'predict', about: 'victim', target: 'bob' })
    world.act('late', { kind: 'predict', about: 'victim', target: 'bob' })
    expect(world.snapshotFor('late').predictions).toEqual({ ann: { victim: 'bob', ejected: null } })
    expect(world.snapshotFor('bob').predictions).toBeNull()
    world.act('ann', { kind: 'predict', about: 'ejected' })
    expect(predictionOf(world)).toEqual({ victim: 'bob' })
  })

  it('counts the next victim only when named 10 s before the murder', () => {
    const world = startRound()
    kill(world, 'ann')
    world.act('ann', { kind: 'predict', about: 'victim', target: 'bob' })
    hold(world, 9)
    kill(world, 'bob')
    expect(right(world)).toBe(0)
    expect(predictionOf(world)).toEqual({})
    world.act('ann', { kind: 'predict', about: 'victim', target: 'cat' })
    hold(world, 6)
    world.act('ann', { kind: 'predict', about: 'victim', target: 'cat' })
    hold(world, 5)
    kill(world, 'cat')
    expect(right(world)).toBe(1)
  })

  it('drops a wrong victim, and one who dies of heartbreak without judging it', () => {
    const world = startRound()
    kill(world, 'ann')
    playersOf(world).get('bob')!.lover = 'cat'
    playersOf(world).get('cat')!.lover = 'bob'
    world.act('ann', { kind: 'predict', about: 'victim', target: 'cat' })
    world.act('ann', { kind: 'predict', about: 'ejected', target: 'cat' })
    hold(world, 11)
    kill(world, 'bob')
    hold(world, 0.2)
    expect(playersOf(world).get('cat')!.alive).toBe(false)
    expect(right(world)).toBe(0)
    expect(predictionOf(world)).toEqual({})
  })

  it('judges the ejected at the end of the meeting, locked once voting opens', () => {
    const world = startRound({ discussionSeconds: 30, votingSeconds: 30 })
    kill(world, 'ann')
    world.act('dan', { kind: 'report' })
    world.act('ann', { kind: 'predict', about: 'ejected', target: 'bob' })
    run(world, 31)
    expect(world.snapshotFor('ann').meeting!.stage).toBe('voting')
    world.act('ann', { kind: 'predict', about: 'ejected', target: 'cat' })
    expect(predictionOf(world)).toEqual({ ejected: 'bob' })
    for (const id of ['cat', 'dan', 'eve']) world.act(id, { kind: 'vote', target: 'bob' })
    run(world, 38)
    expect(playersOf(world).get('bob')!.alive).toBe(false)
    expect(right(world)).toBe(1)
    expect(predictionOf(world)).toEqual({})
  })

  it('makes nobody right on a skipped vote, and locks at once without a discussion', () => {
    const world = startRound({ discussionSeconds: 0, votingSeconds: 30 })
    kill(world, 'ann')
    world.act('ann', { kind: 'predict', about: 'ejected', target: null })
    world.act('dan', { kind: 'report' })
    world.act('ann', { kind: 'predict', about: 'ejected', target: 'bob' })
    expect(predictionOf(world)).toEqual({ ejected: null })
    run(world, 40)
    expect(world.phase).toBe('playing')
    expect(right(world)).toBe(1)
  })

  it('survives a host migration, held time and count included, and a game saved without it', () => {
    const world = startRound()
    kill(world, 'ann')
    world.act('ann', { kind: 'predict', about: 'victim', target: 'bob' })
    hold(world, 11)
    const copy = throughTheWire(world)
    kill(copy, 'bob')
    expect(right(throughTheWire(copy))).toBe(1)
    const save = JSON.parse(JSON.stringify(world.save()))
    delete save.state.$fields.predictions
    expect(World.restore(save).snapshotFor('ann').predictions).toEqual({})
  })
})
