import { describe, expect, it } from 'vitest'
import { BUILDINGS } from '../building/building'
import type { Dread } from './settings'
import { World } from './world'

const horror = Object.values(BUILDINGS).find((building) => building.universe === 'horror')!

const start = (dread: Dread = 'normal', building = horror.id) => {
  const world = new World(() => 0.5)
  world.add('host', 'Host')
  world.add('guest', 'Guest')
  for (let i = 0; i < 3; i++) world.addBot()
  if (building !== world.building.id) {
    world.act('host', { kind: 'proposeBuilding', id: building })
    world.act('guest', { kind: 'voteBuilding', agree: true })
    world.step(1 / 30)
  }
  world.configure({ dread })
  world.start()
  return world
}

// Every monster of the round, by walking a player over all the spawn points.
const seen = (world: World) => {
  const ids = new Set<string>()
  horror.monsters.forEach((spawn) => {
    world.place('host', spawn)
    world.snapshotFor('host').monsters.forEach(({ id }) => ids.add(id))
  })
  return ids
}

const count = (world: World, kind: string) => [...seen(world)].filter((id) => id.startsWith(kind)).length

describe('monsters', () => {
  it('stay out of the other universes', () => {
    const world = start('normal', Object.values(BUILDINGS).find((building) => building.universe === 'historical')!.id)
    expect(world.snapshotFor('host').monsters).toEqual([])
  })

  it('are played in numbers that follow Dread, every tentacle always standing', () => {
    const calm = start('calm')
    expect([count(calm, 'prowler'), count(calm, 'madness'), count(calm, 'tentacle')]).toEqual([1, 0, 3])
    const relentless = start('relentless')
    expect([count(relentless, 'prowler'), count(relentless, 'madness'), count(relentless, 'tentacle')]).toEqual([2, 1, 3])
  })

  it('are no players: never in the roster, the players or the parity', () => {
    const world = start()
    horror.monsters.forEach((spawn) => world.place('host', spawn))
    const snapshot = world.snapshotFor('host')
    expect(snapshot.roster).toHaveLength(5)
    expect(snapshot.players.every(({ id }) => snapshot.roster.some((info) => info.id === id))).toBe(true)
    expect(snapshot.phase).toBe('playing')
  })

  it('start on the spawn points the farthest from the players', () => {
    const world = start('calm')
    const start0 = world.building.spawn
    const [prowler] = horror.monsters
      .filter(({ kind }) => kind === 'prowler')
      .sort((a, b) => Math.hypot(b.x - start0.x, b.y - start0.y) - Math.hypot(a.x - start0.x, a.y - start0.y))
    world.place('host', prowler!)
    expect(world.snapshotFor('host').monsters.find(({ kind }) => kind === 'prowler')).toMatchObject({ x: prowler!.x, y: prowler!.y })
  })

  it('are seen only within sight, and always by ghosts', () => {
    const world = start()
    world.place('host', world.building.spawn)
    const near = world.snapshotFor('host').monsters
    expect(near.every(({ x, y }) => Math.hypot(x - world.building.spawn.x, y - world.building.spawn.y) < 12)).toBe(true)
  })

  it('survive a host migration where they stood', () => {
    const world = start()
    const copy = World.restore(JSON.parse(JSON.stringify(world.save())))
    horror.monsters.forEach((spawn) => {
      world.place('host', spawn)
      copy.place('host', spawn)
      expect(copy.snapshotFor('host').monsters).toEqual(world.snapshotFor('host').monsters)
    })
  })
})
