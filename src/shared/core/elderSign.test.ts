import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { BUILDING_IDS, BUILDINGS } from '../building/building'
import { ELDER_SIGN_RECHARGE } from './config'
import { World } from './world'

const temple = Object.values(BUILDINGS).find((building) => building.universe === 'horror')!
// The signs alone: a horror building without any monster.
const horror = { ...temple, id: 'quiet-temple', monsters: [], maxMimics: 0 }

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
  world.start()
  return world
}

const run = (world: World, seconds: number) => {
  for (let i = 0; i < seconds * 10; i++) world.step(0.1)
}

const terror = (world: World) => world.snapshotFor('host').terror!

describe('elder signs', () => {
  it('are only usable near a sign', () => {
    const world = start()
    expect(world.snapshotFor('host').actions.seal).toBe(false)
    world.place('host', horror.elderSigns[0]!)
    expect(world.snapshotFor('host').actions.seal).toBe(true)
  })

  it('take 10 off the Terror and recharge for everyone', () => {
    const world = start()
    run(world, 120)
    const before = terror(world)
    world.place('host', horror.elderSigns[0]!)
    world.act('host', { kind: 'seal' })
    expect(terror(world)).toBeLessThanOrEqual(before - 9)
    expect(world.snapshotFor('host').actions.seal).toBe(false)
    world.place('guest', horror.elderSigns[0]!)
    expect(world.snapshotFor('guest').actions.seal).toBe(false)
    run(world, ELDER_SIGN_RECHARGE + 1)
    expect(world.snapshotFor('guest').actions.seal).toBe(true)
  })

  it('never take the Terror below zero', () => {
    const world = start()
    world.place('host', horror.elderSigns[0]!)
    world.act('host', { kind: 'seal' })
    expect(terror(world)).toBe(0)
  })

  it('score points and make the seal keeper', () => {
    const world = start()
    // The bots would seal the Terror down and the round would never awaken.
    ;(world as unknown as { players: Map<string, { brain: unknown }> }).players.forEach((player) => {
      player.brain = null
    })
    for (let use = 0; use < 2; use++) {
      world.place('host', horror.elderSigns[0]!)
      world.act('host', { kind: 'seal' })
      run(world, ELDER_SIGN_RECHARGE + 1)
    }
    run(world, 20 * 60)
    const host = world.snapshotFor('host').summary!.players.find((player) => player.id === 'host')!
    expect(host.seals).toBe(2)
    expect(host.scoreLines.seals).toBe(4)
    expect(host.titles).toContain('sealKeeper')
  }, 30000)
})
