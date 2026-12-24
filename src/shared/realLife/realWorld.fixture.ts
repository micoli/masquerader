import { seeded } from '../sim/simulate'
import { RealWorld } from './realWorld'

// A lobby of players p0, p1… where p0 hosts.
export const house = (players: number, seed = 1): RealWorld => {
  const world = new RealWorld(seeded(seed))
  for (let i = 0; i < players; i++) world.add(`p${i}`, `Player ${i}`)
  world.host = 'p0'
  return world
}

// What a successor resumes, once the game has gone through the network.
export const reload = (world: RealWorld): RealWorld => RealWorld.restore(JSON.parse(JSON.stringify(world.save())), seeded(2))
