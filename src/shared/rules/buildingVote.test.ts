import { afterEach, describe, expect, it } from 'vitest'
import { BUILDINGS, building, useBuilding } from '../building/building'
import { BUILDING_VOTE_SECONDS } from '../core/config'
import { World } from '../core/world'

const lobby = (ids: string[]) => {
  const world = new World()
  ids.forEach((id) => world.add(id, id))
  return world
}

const run = (world: World, seconds: number) => {
  for (let i = 0; i < seconds * 30; i++) world.step(1 / 30)
}

afterEach(() => useBuilding('manor'))

describe('building vote', () => {
  it('switches once everyone agrees', () => {
    const world = lobby(['a', 'b', 'c'])
    world.act('a', { kind: 'proposeBuilding', id: 'abbey' })
    world.act('b', { kind: 'voteBuilding', agree: true })
    world.act('c', { kind: 'voteBuilding', agree: true })
    world.step(1 / 30)
    expect(world.snapshotFor('a').building).toBe('abbey')
    expect(building().id).toBe('abbey')
    expect(world.snapshotFor('a').buildingVote).toBeNull()
  })

  it('moves the players to the new spawn', () => {
    const world = lobby(['a', 'b'])
    world.act('a', { kind: 'proposeBuilding', id: 'abbey' })
    world.act('b', { kind: 'voteBuilding', agree: true })
    world.step(1 / 30)
    const { spawn } = BUILDINGS.abbey
    const [self] = world.snapshotFor('a').players
    expect(Math.hypot(self.x - spawn.x, self.y - spawn.y)).toBeLessThanOrEqual(3)
  })

  it('accepts when half of the voters or more agree', () => {
    const world = lobby(['a', 'b'])
    world.act('a', { kind: 'proposeBuilding', id: 'abbey' })
    world.act('b', { kind: 'voteBuilding', agree: false })
    world.step(1 / 30)
    expect(world.snapshotFor('a').building).toBe('abbey')
  })

  it('refuses when fewer than half agree', () => {
    const world = lobby(['a', 'b', 'c'])
    world.act('a', { kind: 'proposeBuilding', id: 'abbey' })
    world.act('b', { kind: 'voteBuilding', agree: false })
    world.act('c', { kind: 'voteBuilding', agree: false })
    world.step(1 / 30)
    expect(world.snapshotFor('a').building).toBe('manor')
    expect(world.snapshotFor('a').buildingVote).toBeNull()
  })

  it('only counts the players who voted when time runs out', () => {
    const world = lobby(['a', 'b', 'c', 'd'])
    world.act('a', { kind: 'proposeBuilding', id: 'abbey' })
    expect(world.snapshotFor('b').buildingVote).toMatchObject({ agree: 1, against: 0, ownVote: null })
    run(world, BUILDING_VOTE_SECONDS + 1)
    expect(world.snapshotFor('a').building).toBe('abbey')
  })

  it('ignores bots and unknown buildings', () => {
    const world = lobby(['a', 'b'])
    world.addBot()
    world.act('a', { kind: 'proposeBuilding', id: 'castle' })
    expect(world.snapshotFor('a').buildingVote).toBeNull()
    world.act('a', { kind: 'proposeBuilding', id: 'manor' })
    expect(world.snapshotFor('a').buildingVote).toBeNull()
    world.act('a', { kind: 'proposeBuilding', id: 'abbey' })
    world.act('b', { kind: 'voteBuilding', agree: true })
    world.step(1 / 30)
    expect(world.snapshotFor('a').building).toBe('abbey')
  })

  it('is closed during a round', () => {
    const world = lobby(['a', 'b', 'c', 'd'])
    world.start()
    world.act('a', { kind: 'proposeBuilding', id: 'abbey' })
    expect(world.snapshotFor('a').buildingVote).toBeNull()
  })

  it('works again once a round is over', () => {
    const world = lobby(['a', 'b', 'c', 'd'])
    world.start()
    world.backToLobby()
    world.act('a', { kind: 'proposeBuilding', id: 'abbey' })
    expect(world.snapshotFor('a').buildingVote).not.toBeNull()
  })

  it('plays a round in the new building', () => {
    const world = lobby(['a', 'b', 'c', 'd'])
    world.act('a', { kind: 'proposeBuilding', id: 'abbey' })
    ;['b', 'c', 'd'].forEach((id) => world.act(id, { kind: 'voteBuilding', agree: true }))
    world.step(1 / 30)
    world.start()
    run(world, 5)
    const snapshot = world.snapshotFor('a')
    expect(snapshot.building).toBe('abbey')
    expect(snapshot.tasks.every((task) => task.station)).toBe(true)
  })
})
