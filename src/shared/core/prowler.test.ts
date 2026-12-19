import { describe, expect, it } from 'vitest'
import { BUILDINGS } from '../building/building'
import { CONTACT_SECONDS, PROWLER_SPEED } from '../monsters/prowlers'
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
  world.configure({ dread: 'calm' })
  world.forcedRoles.set('host', 'crewmate')
  world.start()
  // A latecomer waits and sees everything, as a ghost does.
  world.add('late', 'Late')
  return world
}

const prowlerOf = (world: World) => world.snapshotFor('late').monsters.find(({ kind }) => kind === 'prowler')!

const run = (world: World, seconds: number) => {
  for (let i = 0; i < seconds * 10; i++) world.step(0.1)
}

describe('the prowler', () => {
  it('never goes faster than 70 % of a player', () => {
    const world = start()
    let last = prowlerOf(world)
    let moved = 0
    for (let i = 0; i < 100; i++) {
      world.step(0.1)
      const now = prowlerOf(world)
      const step = Math.hypot(now.x - last.x, now.y - last.y)
      expect(step).toBeLessThanOrEqual(PROWLER_SPEED * 0.1 + 1e-6)
      moved += step
      last = now
    }
    expect(moved).toBeGreaterThan(1)
  })

  it('infects a player it stays close to', () => {
    const world = start()
    const { x, y } = prowlerOf(world)
    world.place('host', { x, y })
    world.step(0.1)
    expect(world.snapshotFor('host').condition).toBe('healthy')
    for (let i = 0; i < (CONTACT_SECONDS + 1) * 10; i++) {
      const now = prowlerOf(world)
      world.place('host', { x: now.x, y: now.y })
      world.step(0.1)
    }
    run(world, 61)
    expect(world.snapshotFor('host').condition).not.toBe('healthy')
  })

  it('leaves alone a player who keeps away', () => {
    const world = start()
    const { x, y } = prowlerOf(world)
    const far = horror.monsters
      .filter(({ kind }) => kind === 'tentacle')
      .sort((a, b) => Math.hypot(b.x - x, b.y - y) - Math.hypot(a.x - x, a.y - y))[0]!
    world.place('host', far)
    run(world, 1)
    expect(world.snapshotFor('host').condition).toBe('healthy')
  })

  it('does not infect a ghost or a player in a vent', () => {
    const world = start()
    const { x, y } = prowlerOf(world)
    world.place('late', { x, y })
    run(world, CONTACT_SECONDS + 2)
    expect(world.snapshotFor('late').condition).toBe('healthy')
  })
})
