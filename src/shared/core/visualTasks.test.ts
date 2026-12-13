import { describe, expect, it } from 'vitest'
import { Suspicion } from '../bots/suspicion'
import { DEFAULT_BUILDING } from '../building/building'
import type { Task } from '../rules/tasks'
import { assignTasks } from '../rules/tasks'
import type { Player } from './player'
import type { TaskKind } from './types'
import { World } from './world'

const startRound = (visualTasks = true) => {
  const world = new World(() => 0.5)
  for (const id of ['ann', 'bob', 'cat', 'dan']) world.add(id, id)
  world.forcedRoles.set('dan', 'impostor')
  world.configure({ visualTasks })
  world.start()
  const players = (world as unknown as { players: Map<string, Player> }).players
  return { world, players }
}

// Hands the player a task of that kind and stands them at its station.
const atStation = (player: Player, kind: TaskKind): Task => {
  const template = DEFAULT_BUILDING.templates.find((t) => t.kind === kind)!
  const task = { id: 'seen', ...template, step: 0 }
  player.tasks = [task]
  Object.assign(player, { x: task.stations[0]!.x, y: task.stations[0]!.y })
  return task
}

const performanceSeen = (world: World, players: Map<string, Player>, id: string) => {
  Object.assign(players.get('bob')!, { x: players.get(id)!.x, y: players.get(id)!.y })
  return world.snapshotFor('bob').players.find((p) => p.id === id)?.performing
}

describe('visual tasks', () => {
  it('shows a crewmate whose station window is open', () => {
    const { world, players } = startRound()
    const task = atStation(players.get('ann')!, 'candelabra')
    expect(performanceSeen(world, players, 'ann')).toBeUndefined()
    world.act('ann', { kind: 'work', id: task.id })
    expect(performanceSeen(world, players, 'ann')?.kind).toBe('candelabra')
    world.act('ann', { kind: 'work', id: null })
    expect(performanceSeen(world, players, 'ann')).toBeUndefined()
  })

  it('shows nothing for an impostor, a hidden task, or a player away from the station', () => {
    const { world, players } = startRound()
    atStation(players.get('dan')!, 'piano')
    world.act('dan', { kind: 'work', id: 'seen' })
    expect(performanceSeen(world, players, 'dan')).toBeUndefined()

    atStation(players.get('ann')!, 'wires')
    world.act('ann', { kind: 'work', id: 'seen' })
    expect(performanceSeen(world, players, 'ann')).toBeUndefined()

    atStation(players.get('ann')!, 'piano')
    players.get('ann')!.x += 3
    expect(performanceSeen(world, players, 'ann')).toBeUndefined()
  })

  it('shows nothing and hands out no candelabra when turned off', () => {
    const { world, players } = startRound(false)
    atStation(players.get('ann')!, 'piano')
    world.act('ann', { kind: 'work', id: 'seen' })
    expect(performanceSeen(world, players, 'ann')).toBeUndefined()
    expect(assignTasks(DEFAULT_BUILDING, DEFAULT_BUILDING.templates.length, Math.random, false).map((t) => t.kind)).not.toContain(
      'candelabra',
    )
  })

  it('never lets a bot suspect a player it saw working', () => {
    const suspicion = new Suspicion()
    suspicion.witness('ann', 'nearBody')
    suspicion.hear('bob', 'ann', 10)
    expect(suspicion.prime(() => true)).toBe('ann')
    suspicion.exonerate('ann')
    expect(suspicion.prime(() => true)).toBeNull()
    expect(suspicion.found(() => true)).toEqual([])
    suspicion.adjourn(true)
    expect(suspicion.trusts('ann')).toBe(true)
  })
})
