import { describe, expect, it } from 'vitest'
import { BUILDINGS } from '../building/building'
import { TERROR_FILL_MINUTES } from './config'
import { World } from './world'

const horror = Object.values(BUILDINGS).find((building) => building.universe === 'horror')!
const manor = Object.values(BUILDINGS).find((building) => building.universe === 'historical')!

const start = (building = horror.id, dread: 'calm' | 'normal' | 'relentless' = 'normal') => {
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

const run = (world: World, seconds: number) => {
  for (let i = 0; i < seconds * 10; i++) world.step(0.1)
}

describe('the Terror', () => {
  it('stays out of the other universes', () => {
    const world = start(manor.id)
    run(world, 600)
    expect(world.snapshotFor('host').terror).toBeNull()
    expect(world.phase).toBe('playing')
  })

  it('rises with time until it is half full', () => {
    const world = start()
    run(world, (TERROR_FILL_MINUTES.normal * 60) / 2)
    expect(world.snapshotFor('host').terror).toBeGreaterThanOrEqual(49)
    expect(world.snapshotFor('host').terror).toBeLessThanOrEqual(50)
  })

  it('fills faster when relentless', () => {
    const world = start(horror.id, 'relentless')
    run(world, (TERROR_FILL_MINUTES.relentless * 60) / 2)
    expect(world.snapshotFor('host').terror).toBeGreaterThanOrEqual(49)
  })

  it('ends the round with nobody winning when it is full', () => {
    const world = start(horror.id, 'relentless')
    run(world, TERROR_FILL_MINUTES.relentless * 60 + 1)
    const snapshot = world.snapshotFor('host')
    expect(snapshot.phase).toBe('ended')
    expect(snapshot.winner).toBe('nobody')
    expect(snapshot.summary?.cause).toBe('awakening')
    expect(snapshot.summary?.players.some((player) => player.won)).toBe(false)
  })

  it('is lost on a return to the lobby', () => {
    const world = start()
    run(world, 60)
    world.backToLobby()
    world.start()
    expect(world.snapshotFor('host').terror).toBe(0)
  })

  it('survives a host migration', () => {
    const world = start()
    run(world, 120)
    const copy = World.restore(world.save())
    expect(copy.snapshotFor('host').terror).toBe(world.snapshotFor('host').terror)
  })
})
