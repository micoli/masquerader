import { describe, expect, it } from 'vitest'
import { BUILDINGS } from '../building/building'
import type { Monster } from '../monsters/monsters'
import { COCOON_SECONDS } from './config'
import type { Dread } from './settings'
import { World } from './world'

const station = Object.values(BUILDINGS).find((building) => building.universe === 'science-fiction')!

const start = (dread: Dread = 'normal') => {
  const world = new World(() => 0.5)
  world.add('host', 'Host')
  world.add('guest', 'Guest')
  for (let i = 0; i < 3; i++) world.addBot()
  world.act('host', { kind: 'proposeBuilding', id: station.id })
  world.act('guest', { kind: 'voteBuilding', agree: true })
  world.step(1 / 30)
  world.configure({ dread })
  world.directed = false
  world.start()
  return world
}

const monstersOf = (world: World) => (world as unknown as { monsters: Monster[] }).monsters
const kinds = (world: World) => monstersOf(world).map(({ kind }) => kind)

const lurkerOn = (world: World, id: string) => {
  const lurker = monstersOf(world).find(({ kind }) => kind === 'lurker')!
  const player = world.inspect().find((p) => p.id === id)!
  Object.assign(lurker, { x: player.x, y: player.y })
  return lurker
}

describe('aliens', () => {
  it('come with the science-fiction universe, the melter past calm', () => {
    expect(kinds(start('calm'))).toEqual(['lurker'])
    expect(kinds(start())).toEqual(['lurker', 'melter'])
  })

  it('leave a player who stands still', () => {
    const world = start('calm')
    lurkerOn(world, 'host')
    world.step(1 / 30)
    expect(world.snapshotFor('host').cocooned).toBe(false)
  })

  it('cocoon a player who moves, then let go in time', () => {
    const world = start('calm')
    lurkerOn(world, 'host')
    world.setInput('host', { x: 1, y: 0 })
    world.step(1 / 30)
    expect(world.snapshotFor('host').cocooned).toBe(true)
    for (let t = 0; t <= COCOON_SECONDS; t++) world.step(1)
    expect(world.snapshotFor('host').cocooned).toBe(false)
  })

  it('are driven away by a beacon', () => {
    const world = start()
    const beacon = station.beacons[0]!
    world.place('host', beacon)
    expect(world.snapshotFor('host').actions.pulse).toBe(true)
    world.act('host', { kind: 'pulse' })
    expect(monstersOf(world).find(({ kind }) => kind === 'lurker')!.duct).toBe('hidden')
    expect(world.snapshotFor('host').actions.pulse).toBe(false)
  })

  it('survive a host migration', () => {
    const world = start()
    for (let t = 0; t < 10; t++) world.step(0.5)
    const copy = World.restore(JSON.parse(JSON.stringify(world.save())))
    expect(monstersOf(copy)).toEqual(monstersOf(world))
    expect(copy.snapshotFor('host').corroded).toEqual(world.snapshotFor('host').corroded)
  })
})
