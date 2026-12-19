import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { BUILDING_IDS, BUILDINGS } from '../building/building'
import { AURA_RANGE, FALSE_ALARM_TERROR, HALLUCINATION_AFTER, HALLUCINATION_SECONDS } from '../monsters/madness'
import { World } from './world'

const temple = Object.values(BUILDINGS).find((building) => building.universe === 'horror')!
// One creature alone, to watch it.
const horror = { ...temple, id: 'madness-temple', monsters: [temple.monsters.find(({ kind }) => kind === 'madness')!], maxMimics: 0 }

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
  world.forcedRoles.set('guest', 'crewmate')
  world.start()
  world.add('late', 'Late')
  return world
}

const creature = (world: World) => world.snapshotFor('late').monsters.find(({ kind }) => kind === 'madness')!

const run = (world: World, seconds: number) => {
  for (let i = 0; i < seconds * 10; i++) world.step(0.1)
}

// Keeps a player next to the creature, wherever it drifts.
const stay = (world: World, id: string, seconds: number, offset = 1) => {
  for (let i = 0; i < seconds * 10; i++) {
    const { x, y } = creature(world)
    world.place(id, { x: x + offset, y })
    world.step(0.1)
  }
}

describe('a madness creature', () => {
  it('shortens the sight of whoever stands in its aura', () => {
    const world = start()
    const far = world.snapshotFor('host').sight
    const { x, y } = creature(world)
    world.place('host', { x: x + 1, y })
    expect(world.snapshotFor('host').sight).toBeLessThan(far)
    expect(AURA_RANGE).toBeGreaterThan(1)
  })

  it('blurs the names and colours of the others for whoever stands in its aura', () => {
    const world = start()
    const { x, y } = creature(world)
    world.place('host', { x: x + 1, y })
    const roster = world.snapshotFor('host').roster
    expect(roster.find((p) => p.id === 'guest')?.name).toBe('???')
    expect(roster.find((p) => p.id === 'host')?.name).toBe('Host')
    expect(world.snapshotFor('guest').roster.find((p) => p.id === 'host')?.name).toBe('Host')
  })

  it('shows a false body to a single player after a while, who gets no meeting by reporting it', () => {
    const world = start()
    stay(world, 'host', HALLUCINATION_AFTER + 1)
    const seen = world.snapshotFor('host').bodies
    expect(seen).toHaveLength(1)
    expect(world.snapshotFor('guest').bodies).toHaveLength(0)
    const before = world.snapshotFor('host').terror!
    world.place('host', seen[0]!)
    expect(world.snapshotFor('host').actions.report).toBe(true)
    world.act('host', { kind: 'report' })
    expect(world.snapshotFor('host').phase).toBe('playing')
    expect(world.snapshotFor('host').bodies).toHaveLength(0)
    expect(world.snapshotFor('host').terror!).toBeGreaterThanOrEqual(before + FALSE_ALARM_TERROR - 0.5)
  })

  it('lets the false body fade away', () => {
    const world = start()
    stay(world, 'host', HALLUCINATION_AFTER + 1)
    expect(world.snapshotFor('host').bodies).toHaveLength(1)
    world.place('host', world.building.spawn)
    run(world, HALLUCINATION_SECONDS + 1)
    expect(world.snapshotFor('host').bodies).toHaveLength(0)
  })

  it('leaves ghosts alone but is seen by them', () => {
    const world = start()
    expect(creature(world)).toBeDefined()
    const { x, y } = creature(world)
    world.place('late', { x: x + 1, y })
    expect(world.snapshotFor('late').roster.find((p) => p.id === 'host')?.name).toBe('Host')
  })

  it('feeds the Terror while a player stands in its aura', () => {
    const calm = start()
    const dazed = start()
    run(calm, 40)
    stay(dazed, 'host', 40)
    expect(dazed.snapshotFor('host').terror!).toBeGreaterThan(calm.snapshotFor('host').terror! + 1)
  })

  it('drifts slowly from room to room', () => {
    const world = start()
    const first = creature(world)
    run(world, 30)
    const second = creature(world)
    const moved = Math.hypot(second.x - first.x, second.y - first.y)
    expect(moved).toBeGreaterThan(0.5)
    expect(moved).toBeLessThanOrEqual(30 * 7 * 0.4 + 0.1)
  })
})
