import { describe, expect, it } from 'vitest'
import { DEFAULT_BUILDING } from '../building/building'
import { World } from './world'

const run = (world: World, seconds: number) => {
  for (let i = 0; i < seconds * 30; i++) world.step(1 / 30)
}

const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}

const playerOf = (world: World, id: string) => (world as unknown as { players: Map<string, Record<string, unknown>> }).players.get(id)!

const throughTheWire = (world: World) => World.restore(JSON.parse(JSON.stringify(world.save())))

describe('world save', () => {
  it('gives a player saved before universes the same outfit everywhere', () => {
    const world = new World()
    world.add('a', 'a')
    const player = playerOf(world, 'a')
    delete player.wardrobe
    const copy = World.restore(JSON.parse(JSON.stringify(world.save())))
    expect(playerOf(copy, 'a').wardrobe).toMatchObject({ historical: player.outfit })
  })

  it('resumes a round with bots exactly where it stood', () => {
    const world = new World(seeded(7))
    world.add('host', 'Host')
    world.add('guest', 'Guest')
    for (let i = 0; i < 5; i++) world.addBot()
    world.start()
    run(world, 40)
    const copy = throughTheWire(world)
    ;['host', 'guest', 'bot-1'].forEach((id) => expect(copy.snapshotFor(id)).toEqual(world.snapshotFor(id)))
    expect(() => run(copy, 120)).not.toThrow()
  })

  it('keeps an impostor inside the very vent of the building', () => {
    const world = new World()
    world.add('host', 'Host')
    world.act('host', { kind: 'practiceRole', role: 'impostor' })
    const [vent] = DEFAULT_BUILDING.vents
    Object.assign(playerOf(world, 'host'), { x: vent.x, y: vent.y })
    world.act('host', { kind: 'vent' })
    expect(world.snapshotFor('host').vent).not.toBeNull()
    const copy = throughTheWire(world)
    expect(copy.snapshotFor('host').vent).toEqual(world.snapshotFor('host').vent)
    expect(copy.snapshotFor('host').vent?.exits).not.toContainEqual(vent)
  })

  it('resumes a running sabotage without it holding on to the building', () => {
    const world = new World()
    world.add('host', 'Host')
    world.act('host', { kind: 'practiceRole', role: 'impostor' })
    world.act('host', { kind: 'sabotage', target: 'boiler' })
    const { sabotage } = world.snapshotFor('host')
    expect(sabotage?.stations).toEqual(DEFAULT_BUILDING.sabotage.boiler)
    const save = JSON.parse(JSON.stringify(world.save()))
    expect(JSON.stringify(save.state)).not.toContain('"$shared":""')
    expect(World.restore(save).snapshotFor('host').sabotage).toEqual(sabotage)
  })

  it('has no successor unless the host takeover is switched on', () => {
    const world = new World()
    world.host = 'host'
    world.add('host', 'Host')
    world.add('first', 'First')
    expect(world.successor()).toBeNull()
  })

  it('picks a ghost, then the living who joined first, then a waiting player as successor', () => {
    const world = new World()
    world.configure({ hostMigration: true })
    world.host = 'host'
    world.add('host', 'Host')
    world.add('first', 'First')
    world.add('second', 'Second')
    world.addBot()
    expect(world.successor()).toBe('first')
    world.start()
    world.add('late', 'Late')
    playerOf(world, 'second').alive = false
    expect(world.successor()).toBe('second')
    world.disconnect('second')
    expect(world.successor()).toBe('first')
    world.disconnect('first')
    expect(world.successor()).toBe('late')
  })
})

describe('world save of an older version', () => {
  it('gives a player the fields added since', () => {
    const world = new World()
    world.add('a', 'a')
    delete playerOf(world, 'a').immune
    delete playerOf(world, 'a').freeing
    const copy = throughTheWire(world)
    expect(playerOf(copy, 'a')).toMatchObject({ immune: 0, freeing: false })
  })

  it('puts the players back on the spawn of the default building when theirs is gone', () => {
    const world = new World()
    world.add('a', 'a')
    const save = world.save()
    const copy = World.restore({ ...JSON.parse(JSON.stringify(save)), building: 'demolished' })
    expect(copy.building.id).toBe(DEFAULT_BUILDING.id)
  })
})
