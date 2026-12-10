import { describe, expect, it } from 'vitest'
import { MAX_PLAYERS, REJOIN_SECONDS } from './config'
import { isWall, rooms, spawn } from '../building/map'
import { centerOf } from '../building/furnish'
import { collides } from '../space/movement'
import { findPath } from '../space/path'
import { canSee } from '../space/visibility'
import { World } from './world'

const fill = (world: World, ids: string[]) => ids.forEach((id) => world.add(id, id))

const run = (world: World, seconds: number) => {
  for (let i = 0; i < seconds * 30; i++) world.step(1 / 30)
}

describe('manor', () => {
  it('connects every room to the ballroom', () => {
    Object.values(rooms()).forEach((room) => expect(findPath(spawn(), centerOf(room)).length).toBeGreaterThan(0))
  })

  it('blocks sight through walls', () => {
    expect(isWall(11.5, 2.5)).toBe(true)
    expect(canSee({ x: 9, y: 2.5 }, { x: 13.5, y: 2.5 })).toBe(false)
    expect(canSee({ x: 9, y: 4.5 }, { x: 13.5, y: 4.5 })).toBe(true)
  })
})

describe('world', () => {
  it('gives each player a unique colour and character, up to the maximum', () => {
    const world = new World()
    for (let i = 0; i < MAX_PLAYERS; i++) expect(world.add(`p${i}`, 'x')).toBe(true)
    expect(world.add('extra', 'x')).toBe(false)
    const { roster } = world.snapshotFor('p0')
    expect(new Set(roster.map((p) => p.color)).size).toBe(MAX_PLAYERS)
    expect(new Set(roster.map((p) => p.character)).size).toBe(MAX_PLAYERS)
  })

  it('sends a bot away to seat a human in a full game', () => {
    const world = new World()
    fill(world, ['a', 'b', 'c'])
    for (let i = 0; i < MAX_PLAYERS - 3; i++) world.addBot()
    expect(world.add('newcomer', 'x')).toBe(true)
    const { roster } = world.snapshotFor('a')
    expect(roster).toHaveLength(MAX_PLAYERS)
    expect(roster.filter((p) => p.bot)).toHaveLength(MAX_PLAYERS - 4)
    expect(roster.some((p) => p.id === 'newcomer')).toBe(true)
  })

  it('refuses a human when a full game has no bot, and never ejects for a bot', () => {
    const world = new World()
    for (let i = 0; i < MAX_PLAYERS - 1; i++) world.add(`p${i}`, 'x')
    world.addBot()
    world.addBot()
    expect(world.snapshotFor('p0').roster.filter((p) => p.bot)).toHaveLength(1)
    expect(world.add('extra', 'x')).toBe(true)
    expect(world.add('late', 'x')).toBe(false)
  })

  it('only sends visible players during a round', () => {
    const world = new World()
    fill(world, ['a', 'b', 'c', 'd'])
    world.start()
    // South first, to walk past the candelabra.
    world.setInput('b', { x: 0, y: 1 })
    run(world, 0.3)
    world.setInput('b', { x: -1, y: 0 })
    run(world, 7)
    expect(world.snapshotFor('a').players.map((p) => p.id)).not.toContain('b')
  })

  it('keeps bots moving without crossing walls', () => {
    const world = new World()
    for (let i = 0; i < 5; i++) world.addBot()
    world.revealAll = true
    world.start()
    const before = world.snapshotFor('bot-1').players
    run(world, 10)
    const after = world.snapshotFor('bot-1').players
    expect(after).not.toEqual(before)
    after.forEach((p) => expect(collides(p.x, p.y)).toBe(false))
  })

  it('makes late joiners watch the round and play the next one', () => {
    const world = new World()
    fill(world, ['a', 'b', 'c', 'd'])
    world.start()
    world.add('late', 'late')
    const watched = world.snapshotFor('late')
    expect(watched.spectating).toBe(true)
    expect(watched.role).toBeNull()
    expect(watched.players.map((p) => p.id).sort()).toEqual(['a', 'b', 'c', 'd', 'late'])
    expect(watched.players.find((p) => p.id === 'late')?.ghost).toBe(true)
    expect(world.snapshotFor('a').players.map((p) => p.id)).not.toContain('late')
    expect(world.snapshotFor('a').roster.map((p) => p.id)).not.toContain('late')
    expect(watched.roster.map((p) => p.id)).toContain('late')
    const before = watched.players.find((p) => p.id === 'late')!
    world.setInput('late', { x: 1, y: 0 })
    run(world, 1)
    expect(world.snapshotFor('late').players.find((p) => p.id === 'late')!.x).toBeGreaterThan(before.x)
    world.backToLobby()
    expect(world.snapshotFor('late').players).toHaveLength(5)
  })

  it('seats a late joiner in a full round only in place of a bot, ejected when the round is over', () => {
    const world = new World()
    fill(world, ['a', 'b', 'c'])
    for (let i = 0; i < MAX_PLAYERS - 3; i++) world.addBot()
    world.start()
    const bots = MAX_PLAYERS - 3
    for (let i = 0; i < bots; i++) expect(world.add(`late${i}`, 'x')).toBe(true)
    expect(world.add('extra', 'x')).toBe(false)
    expect(world.snapshotFor('a').roster.filter((p) => p.bot)).toHaveLength(bots)
    world.backToLobby()
    const { roster } = world.snapshotFor('a')
    expect(roster).toHaveLength(MAX_PLAYERS)
    expect(roster.filter((p) => p.bot)).toHaveLength(0)
    expect(new Set(roster.map((p) => p.color)).size).toBe(MAX_PLAYERS)
    expect(new Set(roster.map((p) => p.character)).size).toBe(MAX_PLAYERS)
  })

  it('refuses a late joiner in a full round without bots', () => {
    const world = new World()
    fill(world, Array.from({ length: MAX_PLAYERS }, (_, i) => `p${i}`))
    world.start()
    expect(world.add('late', 'x')).toBe(false)
  })

  it('keeps the bot when a departed player frees the seat of a late joiner', () => {
    const world = new World()
    fill(world, Array.from({ length: MAX_PLAYERS - 1 }, (_, i) => `p${i}`))
    world.addBot()
    world.start()
    expect(world.add('late', 'x')).toBe(true)
    world.disconnect('p0')
    run(world, REJOIN_SECONDS + 1)
    world.backToLobby()
    const { roster } = world.snapshotFor('late')
    expect(roster).toHaveLength(MAX_PLAYERS)
    expect(roster.filter((p) => p.bot)).toHaveLength(1)
  })

  it('holds the place of a disconnected player for a while', () => {
    const world = new World()
    fill(world, ['a', 'b', 'c', 'd'])
    world.start()
    world.disconnect('a')
    run(world, REJOIN_SECONDS - 1)
    expect(world.has('a')).toBe(true)
    run(world, 2)
    expect(world.has('a')).toBe(false)
  })
})
