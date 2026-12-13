import { describe, expect, it } from 'vitest'
import { DEFAULT_BUILDING } from '../building/building'
import { World } from './world'

const lobby = () => {
  const world = new World()
  ;['a', 'b'].forEach((id) => world.add(id, id))
  return world
}

const put = (world: World, id: string, at: { x: number; y: number }) => {
  Object.assign((world as unknown as { players: Map<string, { x: number; y: number }> }).players.get(id)!, at)
}

describe('exploring as an impostor', () => {
  it('toggles the impostor role in the lobby only', () => {
    const world = lobby()
    world.act('a', { kind: 'practiceRole', role: 'impostor' })
    expect(world.snapshotFor('a').role).toBe('impostor')
    expect(world.snapshotFor('b').role).toBeNull()
    world.act('a', { kind: 'practiceRole', role: null })
    expect(world.snapshotFor('a').role).toBeNull()
  })

  it('lets the impostor use vents and sabotage without ending anything', () => {
    const world = lobby()
    world.act('a', { kind: 'practiceRole', role: 'impostor' })
    const [vent] = DEFAULT_BUILDING.vents
    put(world, 'a', vent)
    expect(world.snapshotFor('a').actions).toMatchObject({ vent: true, sabotage: true, kill: null })
    world.act('a', { kind: 'vent' })
    expect(world.snapshotFor('a').vent?.inside).toBe(true)
    world.act('a', { kind: 'sabotage', target: 'boiler' })
    expect(world.snapshotFor('b').sabotage?.kind).toBe('boiler')
    for (let i = 0; i < 50 * 30; i++) world.step(1 / 30)
    const snapshot = world.snapshotFor('a')
    expect(snapshot.phase).toBe('lobby')
    expect(snapshot.sabotage).toBeNull()
  })

  it('gives crewmates nothing to do with vents', () => {
    const world = lobby()
    put(world, 'a', DEFAULT_BUILDING.vents[0])
    expect(world.snapshotFor('a').actions.vent).toBe(false)
    expect(world.snapshotFor('a').actions.sabotage).toBe(false)
  })

  it('forgets the practice role when a round starts', () => {
    const world = new World()
    ;['a', 'b', 'c', 'd'].forEach((id) => world.add(id, id))
    world.forcedRoles.set('a', 'crewmate')
    world.act('a', { kind: 'practiceRole', role: 'impostor' })
    world.start()
    expect(world.snapshotFor('a').role).toBe('crewmate')
  })
})
