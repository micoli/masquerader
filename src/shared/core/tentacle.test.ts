import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { BUILDING_IDS, BUILDINGS } from '../building/building'
import { FREEING_SECONDS, SEIZE_GRACE_SECONDS, SEIZED_SECONDS } from './config'
import { World } from './world'

const temple = Object.values(BUILDINGS).find((building) => building.universe === 'horror')!
const spot = temple.monsters.find(({ kind }) => kind === 'tentacle')!
// One tentacle alone, to watch it.
const horror = { ...temple, id: 'tentacle-temple', monsters: [spot], maxMimics: 0 }

beforeAll(() => {
  BUILDINGS[horror.id] = horror
  BUILDING_IDS.push(horror.id)
})

afterAll(() => {
  delete BUILDINGS[horror.id]
  BUILDING_IDS.splice(BUILDING_IDS.indexOf(horror.id), 1)
})

const start = () => {
  const world = new World(() => 0.5)
  world.add('host', 'Host')
  world.add('guest', 'Guest')
  for (let i = 0; i < 3; i++) world.addBot()
  world.act('host', { kind: 'proposeBuilding', id: horror.id })
  world.act('guest', { kind: 'voteBuilding', agree: true })
  world.step(1 / 30)
  world.forcedRoles.set('host', 'crewmate')
  world.forcedRoles.set('guest', 'impostor')
  world.start()
  return world
}

const run = (world: World, seconds: number) => {
  for (let i = 0; i < seconds * 10; i++) world.step(0.1)
}

const wake = (world: World) => {
  run(world, 16)
  world.act('guest', { kind: 'sabotage', target: 'lights' })
}

const seized = (world: World, id = 'host') => world.snapshotFor(id).seized

describe('a tentacle', () => {
  it('sleeps while the Terror is low and the lights are on', () => {
    const world = start()
    world.place('host', spot)
    run(world, 2)
    expect(seized(world)).toBe(false)
  })

  it('holds whoever comes close once the lights are out', () => {
    const world = start()
    wake(world)
    world.place('host', spot)
    world.step(0.1)
    expect(seized(world)).toBe(true)
    world.setInput('host', { x: 1, y: 0 })
    run(world, 1)
    const { x } = world.snapshotFor('host').players.find((p) => p.id === 'host')!
    expect(Math.abs(x - spot.x)).toBeLessThan(0.5)
  })

  it('lets another player free the prisoner in two seconds, then leaves them alone for a while', () => {
    const world = start()
    wake(world)
    // The prisoner is caught at the edge of the reach, and the helper stands beyond it.
    world.place('host', { x: spot.x + 1.1, y: spot.y })
    world.step(0.1)
    expect(seized(world)).toBe(true)
    world.place('guest', { x: spot.x + 2, y: spot.y })
    expect(world.snapshotFor('guest').actions.free).toBe('host')
    world.act('guest', { kind: 'free', on: true })
    run(world, FREEING_SECONDS - 0.5)
    expect(seized(world)).toBe(true)
    run(world, 1)
    expect(seized(world)).toBe(false)
    run(world, SEIZE_GRACE_SECONDS - 2)
    expect(seized(world)).toBe(false)
  })

  it('lets go by itself after ten seconds', () => {
    const world = start()
    wake(world)
    world.place('host', spot)
    run(world, SEIZED_SECONDS - 1)
    expect(seized(world)).toBe(true)
    run(world, 2)
    expect(seized(world)).toBe(false)
  })

  it('never kills, and adds to the Terror', () => {
    const world = start()
    wake(world)
    const before = world.snapshotFor('host').terror!
    world.place('host', spot)
    run(world, 2)
    expect(world.snapshotFor('host').alive).toBe(true)
    expect(world.snapshotFor('host').terror!).toBeGreaterThanOrEqual(before + 2)
  })

  it('is let go at a meeting', () => {
    const world = start()
    wake(world)
    world.place('host', spot)
    world.step(0.1)
    world.place('host', world.building.spawn)
    world.act('host', { kind: 'emergency' })
    expect(world.snapshotFor('host').phase).toBe('meeting')
    expect(seized(world)).toBe(false)
  })
})
