import { RESULT_SECONDS } from '../core/config'
import type { Role, TaskKind } from '../core/types'
import { seeded } from '../sim/simulate'
import { BADGES, badgeText, STATION_IDS } from './codes'
import { REVEAL_SECONDS } from './limits'
import { RealWorld } from './realWorld'
import type { RealSettings } from './settings'
import type { Survey } from './survey'
import type { ScanAnswer } from './types'

const TASKS: TaskKind[] = ['wires', 'levers', 'laser', 'keypad', 'swipe', 'vials', 'mice']

export const [WIRES, LEVERS, LASER, KEYPAD, SWIPE, VIALS, MICE] = STATION_IDS as [string, string, string, string, string, string, string]
export const [EMERGENCY, BOILER_A, BOILER_B, COMMUNICATIONS] = STATION_IDS.slice(-4) as [string, string, string, string]

// A house where every mechanic works.
export const HOUSE: Survey = {
  ...Object.fromEntries(TASKS.map((task, i) => [STATION_IDS[i]!, { room: `Room ${i}`, use: 'task', task }])),
  [EMERGENCY]: { room: 'Living room', use: 'emergency' },
  [BOILER_A]: { room: 'Cellar', use: 'boilerA' },
  [BOILER_B]: { room: 'Attic', use: 'boilerB' },
  [COMMUNICATIONS]: { room: 'Garage', use: 'communications' },
}

// A lobby of players p0, p1… where p0 hosts and nobody wears a badge.
export const bareHouse = (players: number, seed = 1): RealWorld => {
  const world = new RealWorld(seeded(seed))
  for (let i = 0; i < players; i++) world.add(`p${i}`, `Player ${i}`)
  world.host = 'p0'
  world.survey = HOUSE
  return world
}

// What a successor resumes, once the game has gone through the network.
export const reload = (world: RealWorld): RealWorld => RealWorld.restore(JSON.parse(JSON.stringify(world.save())), seeded(2))

export const run = (world: RealWorld, seconds: number): void => {
  for (let i = 0; i < Math.round(seconds * 10); i++) world.step(0.1)
}

// Scans a code and waits for the answer.
export const scan = (world: RealWorld, id: string, text: string): ScanAnswer | undefined => {
  world.act(id, { kind: 'scan', text })
  run(world, 0.6)
  return world.snapshotFor(id).scan?.answer
}

// Everyone wears a badge, p0 the first one: a round can start.
export const house = (players: number, seed = 1): RealWorld => {
  const world = bareHouse(players, seed)
  for (let i = 0; i < players; i++) world.act(`p${i}`, { kind: 'scan', text: badgeText(BADGES[i]!) })
  run(world, 0.6)
  return world
}

// A round whose scatter is over.
export const playing = (players: number, settings: Partial<RealSettings> = {}, seed = 1): RealWorld => {
  const world = house(players, seed)
  world.configure(settings)
  world.start()
  run(world, REVEAL_SECONDS + world.settings.scatterSeconds + 0.5)
  return world
}

export const idsOf = (world: RealWorld, role: Role): string[] =>
  world.snapshotFor('p0').roster.flatMap(({ id }) => (world.snapshotFor(id).own?.role === role ? [id] : []))

export const badgeOf = (id: string): string => badgeText(BADGES[Number(id.slice(1))]!)

export const fateOf = (world: RealWorld, id: string) => world.snapshotFor(id).own?.fate

const livingOf = (world: RealWorld): string[] =>
  world.snapshotFor('p0').roster.flatMap(({ id }) => (fateOf(world, id) === 'alive' ? [id] : []))

// Everyone says they are there, then goes straight to the vote.
export const gatherAndTalk = (world: RealWorld): void => {
  livingOf(world).forEach((id) => world.act(id, { kind: 'arrive' }))
  run(world, 0.2)
  livingOf(world).forEach((id) => world.act(id, { kind: 'skipDiscussion' }))
  run(world, 0.2)
}

// A whole meeting where the living vote for the same player, or skip, up to the end of the scatter.
export const holdMeeting = (world: RealWorld, target: string | null = null): void => {
  gatherAndTalk(world)
  livingOf(world).forEach((id) => world.act(id, { kind: 'vote', target }))
  run(world, RESULT_SECONDS + 0.4)
}

export const scatterAgain = (world: RealWorld): void => run(world, world.settings.scatterSeconds + 0.2)
