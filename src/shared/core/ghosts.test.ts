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
