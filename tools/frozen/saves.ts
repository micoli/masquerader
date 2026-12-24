import { createHash } from 'node:crypto'
import { World, type WorldSave } from '../../src/shared/core/world'
import { seeded } from '../../src/shared/sim/simulate'

const STEP = 1 / 30
const MAX_SECONDS = 900

export const HUMANS = ['host', 'guest']

const run = (world: World, seconds: number): void => {
  for (let i = 0; i < seconds / STEP; i++) world.step(STEP)
}

const runUntil = (world: World, reached: () => boolean): World => {
  for (let time = 0; !reached(); time += STEP) {
    if (time > MAX_SECONDS) throw new Error('The moment to save never came')
    world.step(STEP)
  }
  return world
}

const open = (seed: number): World => {
  const world = new World(seeded(seed))
  HUMANS.forEach((id) => world.add(id, id))
  for (let i = 0; i < 6; i++) world.addBot()
  world.configure({ impostors: 2, hostMigration: true })
  return world
}

const started = (seed: number): World => {
  const world = open(seed)
  world.start()
  return world
}

const sabotaged = (world: World) => !!world.snapshotFor('host').sabotage

// The moments a save is taken at, each in a round of its own.
export const MOMENTS: Record<string, () => World> = {
  lobby: () => open(11),
  round: () => {
    const world = started(12)
    run(world, 8)
    return world
  },
  sabotage: () => {
    const world = started(13)
    return runUntil(world, () => world.phase === 'playing' && sabotaged(world))
  },
  meeting: () => {
    const world = started(14)
    return runUntil(world, () => world.phase === 'meeting')
  },
  end: () => {
    const world = started(15)
    return runUntil(world, () => world.phase === 'ended')
  },
}

const digestOf = (world: World): string =>
  createHash('sha256')
    .update(JSON.stringify(HUMANS.map((id) => world.snapshotFor(id))))
    .digest('hex')
    .slice(0, 16)

// What the players see once the save is restored, then twenty seconds later.
export const resumedAs = (save: WorldSave): { phase: string; restored: string; later: string } => {
  const world = World.restore(save, seeded(99))
  const { phase } = world
  const restored = digestOf(world)
  run(world, 20)
  return { phase, restored, later: digestOf(world) }
}
