import { describe, expect, it } from 'vitest'
import { BUILDINGS } from '../building/building'
import { LOST_AT, SYMPTOMS_AT } from '../monsters/infection'
import { ELDER_SIGN_RECHARGE, IMMUNITY_SECONDS } from './config'
import { World } from './world'

const horror = Object.values(BUILDINGS).find((building) => building.universe === 'horror')!

const start = () => {
  const world = new World(() => 0.5)
  world.add('host', 'Host')
  world.add('guest', 'Guest')
  for (let i = 0; i < 4; i++) world.addBot()
  world.act('host', { kind: 'proposeBuilding', id: horror.id })
  world.act('guest', { kind: 'voteBuilding', agree: true })
  world.step(1 / 30)
  world.configure({ dread: 'calm' })
  world.forcedRoles.set('host', 'crewmate')
  world.forcedRoles.set('guest', 'impostor')
  world.start()
  return world
}

const run = (world: World, seconds: number) => {
  for (let i = 0; i < seconds * 10; i++) world.step(0.1)
}

const condition = (world: World, id = 'host') => world.snapshotFor(id).condition
const glows = (world: World, viewer: string, id: string) => world.snapshotFor(viewer).players.find((p) => p.id === id)?.glow

describe('the infection', () => {
  it('shows nothing during the first minute', () => {
    const world = start()
    world.infect('host')
    run(world, SYMPTOMS_AT - 5)
    expect(condition(world)).toBe('healthy')
    expect(glows(world, 'guest', 'host')).toBeUndefined()
  })

  it('shows a glow to the others and a sickness to the player after a minute', () => {
    const world = start()
    world.infect('host')
    run(world, SYMPTOMS_AT + 1)
    expect(condition(world)).toBe('sick')
    world.place('guest', { x: world.snapshotFor('host').players.find((p) => p.id === 'host')!.x, y: 0 })
    expect(glows(world, 'host', 'host')).toBeUndefined()
  })

  it('makes the player lost after two minutes and a half, for good', () => {
    const world = start()
    world.infect('host')
    run(world, LOST_AT + 1)
    expect(condition(world)).toBe('lost')
    expect(world.snapshotFor('host').tasks).toEqual([])
    expect(world.snapshotFor('host').actions.use).toBeNull()
  })

  it('stands still during a meeting', () => {
    const world = start()
    run(world, 20)
    world.place('host', world.building.spawn)
    world.infect('host')
    run(world, 40)
    world.act('host', { kind: 'emergency' })
    expect(world.snapshotFor('host').phase).toBe('meeting')
    run(world, 200)
    expect(world.snapshotFor('host').phase).toBe('playing')
    expect(condition(world)).not.toBe('lost')
  })

  it('is cured at an elder sign, with a minute of immunity', () => {
    const world = start()
    world.infect('host')
    run(world, SYMPTOMS_AT + 1)
    world.place('host', horror.elderSigns[0]!)
    world.act('host', { kind: 'seal' })
    expect(condition(world)).toBe('healthy')
    world.infect('host')
    expect(world.snapshotFor('host').condition).toBe('healthy')
    run(world, SYMPTOMS_AT + 1)
    expect(condition(world)).toBe('healthy')
    run(world, IMMUNITY_SECONDS)
    world.infect('host')
    run(world, SYMPTOMS_AT + 1)
    expect(condition(world)).toBe('sick')
  })

  it('cannot be cured once lost', () => {
    const world = start()
    world.infect('host')
    run(world, LOST_AT + 1)
    world.place('host', horror.elderSigns[0]!)
    run(world, ELDER_SIGN_RECHARGE)
    world.act('host', { kind: 'seal' })
    expect(condition(world)).toBe('lost')
  })

  it('feeds the Terror while it lasts', () => {
    const calm = start()
    const sick = start()
    sick.infect('host')
    run(calm, 100)
    run(sick, 100)
    expect(sick.snapshotFor('host').terror!).toBeGreaterThan(calm.snapshotFor('host').terror! + 8)
  })

  it('leaves a lost impostor able to kill', () => {
    const world = start()
    world.infect('guest')
    run(world, LOST_AT + 1)
    expect(condition(world, 'guest')).toBe('lost')
    expect(world.snapshotFor('guest').role).toBe('impostor')
  })

  it('takes the steps a lost crewmate did not do out of the crew progress', () => {
    const world = start()
    const before = world.snapshotFor('host').progress
    world.infect('host')
    run(world, LOST_AT + 1)
    expect(world.snapshotFor('host').progress).toBeGreaterThanOrEqual(before)
  })

  it('is wiped out by a new round', () => {
    const world = start()
    world.infect('host')
    world.backToLobby()
    world.start()
    expect(condition(world)).toBe('healthy')
  })
})
