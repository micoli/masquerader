import { describe, expect, it } from 'vitest'
import { BUILDINGS } from '../building/building'
import { MIMIC_APPEARANCE_TERROR, MIMIC_FIRST_DELAY } from '../monsters/mimics'
import { World } from './world'

const horror = Object.values(BUILDINGS).find((building) => building.universe === 'horror')!

const start = () => {
  const world = new World(() => 0.5)
  world.add('host', 'Host')
  world.add('guest', 'Guest')
  for (let i = 0; i < 3; i++) world.addBot()
  world.act('host', { kind: 'proposeBuilding', id: horror.id })
  world.act('guest', { kind: 'voteBuilding', agree: true })
  world.step(1 / 30)
  world.configure({ dread: 'normal' })
  world.forcedRoles.set('host', 'crewmate')
  world.forcedRoles.set('guest', 'crewmate')
  world.start()
  // A latecomer waits and sees everything, as a ghost does.
  world.add('late', 'Late')
  return world
}

const mimics = (world: World) => world.snapshotFor('late').monsters.filter(({ kind }) => kind === 'mimic')

const run = (world: World, seconds: number, until: () => boolean = () => false) => {
  for (let i = 0; i < seconds * 10 && !until(); i++) world.step(0.1)
}

describe('a mimic', () => {
  it('is not there at the start', () => {
    expect(mimics(start())).toHaveLength(0)
  })

  it('appears out of sight as a player, after a while', () => {
    const world = start()
    run(world, MIMIC_FIRST_DELAY + 120, () => mimics(world).length > 0)
    const [mimic] = mimics(world)
    expect(mimic).toBeDefined()
    expect(world.snapshotFor('late').roster.map((p) => p.id)).toContain(mimic!.as)
    // A ghost sees it for what it is; nobody lists it among the players.
    expect(world.snapshotFor('late').roster.map((p) => p.id)).not.toContain(mimic!.id)
  })

  it('shows as a copy of a player to the living who see it, and as a monster to nobody else', () => {
    const world = start()
    run(world, MIMIC_FIRST_DELAY + 120, () => mimics(world).length > 0)
    const [mimic] = mimics(world)!
    world.place('host', { x: mimic!.x + 3, y: mimic!.y })
    const snapshot = world.snapshotFor('host')
    expect(snapshot.monsters.some(({ kind }) => kind === 'mimic')).toBe(false)
    const state = snapshot.players.find((p) => p.id === mimic!.id)
    expect(state?.disguise).toBe(mimic!.as)
  })

  it('adds to the Terror each time it appears', () => {
    const world = start()
    const calm = start()
    run(world, MIMIC_FIRST_DELAY + 120, () => mimics(world).length > 0)
    const at = world.snapshotFor('late').terror!
    run(calm, 1)
    expect(at).toBeGreaterThanOrEqual(MIMIC_APPEARANCE_TERROR)
  })

  it('vanishes when someone gets close', () => {
    const world = start()
    run(world, MIMIC_FIRST_DELAY + 120, () => mimics(world).length > 0)
    const [mimic] = mimics(world)!
    world.place('host', { x: mimic!.x + 1, y: mimic!.y })
    world.step(0.1)
    expect(mimics(world)).toHaveLength(0)
  })

  it('is gone when a meeting is called', () => {
    const world = start()
    // The emergency button works after 15 seconds.
    run(world, 16)
    run(world, 120, () => mimics(world).length > 0)
    world.place('host', world.building.spawn)
    world.act('host', { kind: 'emergency' })
    expect(world.snapshotFor('host').phase).toBe('meeting')
    expect(mimics(world)).toHaveLength(0)
  })
})
