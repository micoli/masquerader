import { describe, expect, it } from 'vitest'
import { BOILER_SECONDS, DARK_SIGHT_RANGE, IMPOSTOR_SIGHT_RANGE, OPENING_SABOTAGE_COOLDOWN } from '../core/config'
import { findPath } from '../space/path'
import { spawn } from '../building/map'
import { collides } from '../space/movement'
import { sabotageStations } from './sabotage'
import { vents } from './vents'
import { World } from '../core/world'

interface Internals {
  players: Map<string, { x: number; y: number }>
}

const run = (world: World, seconds: number) => {
  for (let i = 0; i < Math.ceil(seconds * 10); i++) world.step(0.1)
}

const startRound = () => {
  const world = new World()
  ;['a', 'b', 'c', 'd', 'e'].forEach((id) => world.add(id, id))
  world.forcedRoles.set('a', 'impostor')
  world.start()
  run(world, OPENING_SABOTAGE_COOLDOWN + 1)
  const players = (world as unknown as Internals).players
  const put = (id: string, { x, y }: { x: number; y: number }) => Object.assign(players.get(id)!, { x, y })
  return { world, put }
}

describe('places', () => {
  it('puts every valve, fuse box and vent within reach', () => {
    ;[...(['lights', 'boiler'] as const).flatMap(sabotageStations), ...vents()].forEach((spot) => {
      expect(collides(spot.x, spot.y)).toBe(false)
      expect(findPath(spawn(), spot).length).toBeGreaterThan(0)
    })
  })
})

describe('sabotage', () => {
  it('only lets impostors trigger it', () => {
    const { world } = startRound()
    world.act('b', { kind: 'sabotage', target: 'lights' })
    expect(world.snapshotFor('b').sabotage).toBeNull()
  })

  it('shortens the sight of the crew until the fuse box is repaired', () => {
    const { world, put } = startRound()
    world.act('a', { kind: 'sabotage', target: 'lights' })
    expect(world.snapshotFor('b').sight).toBe(DARK_SIGHT_RANGE)
    expect(world.snapshotFor('a').sight).toBe(IMPOSTOR_SIGHT_RANGE)
    world.act('b', { kind: 'repair' })
    expect(world.snapshotFor('b').sabotage).not.toBeNull()
    put('b', sabotageStations('lights')[0])
    world.act('b', { kind: 'repair' })
    expect(world.snapshotFor('b').sabotage).toBeNull()
    expect(world.snapshotFor('a').actions.sabotage).toBe(false)
  })

  it('gives the impostor the win when the boiler is left alone', () => {
    const { world, put } = startRound()
    world.act('a', { kind: 'sabotage', target: 'boiler' })
    put('b', sabotageStations('boiler')[0])
    run(world, BOILER_SECONDS + 1)
    expect(world.snapshotFor('b').winner).toBe('impostor')
  })

  it('stops the boiler with one player at each valve', () => {
    const { world, put } = startRound()
    world.act('a', { kind: 'sabotage', target: 'boiler' })
    put('b', sabotageStations('boiler')[0])
    put('c', sabotageStations('boiler')[1])
    run(world, 1)
    expect(world.snapshotFor('b').sabotage).toBeNull()
  })

  it('is repaired by bots', () => {
    const world = new World()
    for (let i = 0; i < 4; i++) world.addBot()
    world.add('human', 'human')
    world.forcedRoles.set('human', 'impostor')
    world.start()
    run(world, OPENING_SABOTAGE_COOLDOWN + 1)
    world.act('human', { kind: 'sabotage', target: 'boiler' })
    run(world, BOILER_SECONDS)
    expect(world.snapshotFor('human').sabotage).toBeNull()
    expect(world.snapshotFor('human').winner).not.toBe('impostor')
  })
})

describe('vents', () => {
  it('hides an impostor and carries them along a passage', () => {
    const { world, put } = startRound()
    put('a', vents()[0])
    put('b', { x: vents()[0].x - 2, y: vents()[0].y })
    world.act('a', { kind: 'vent' })
    expect(world.snapshotFor('b').players.map((p) => p.id)).not.toContain('a')
    const [exit] = world.snapshotFor('a').vent!.exits
    world.act('a', { kind: 'crawl', to: exit.id })
    world.act('a', { kind: 'vent' })
    expect(world.snapshotFor('a').players.find((p) => p.id === 'a')).toMatchObject({ x: exit.x, y: exit.y })
  })

  it('is closed to the crew', () => {
    const { world, put } = startRound()
    put('b', vents()[0])
    world.act('b', { kind: 'vent' })
    expect(world.snapshotFor('b').vent).toBeNull()
  })
})
