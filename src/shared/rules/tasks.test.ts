import { describe, expect, it } from 'vitest'
import { DEFAULT_BUILDING } from '../building/building'
import { SETTING_CHOICES } from '../core/settings'
import { World } from '../core/world'
import { collides } from '../space/movement'
import { findPath } from '../space/path'
import { budgetOf } from './taskDifficulty'
import { assignTasks, pointsOf, type Task } from './tasks'

interface Internals {
  players: Map<string, { x: number; y: number; alive: boolean; tasks: Task[] }>
}

const startRound = () => {
  const world = new World()
  ;['a', 'b', 'c', 'd'].forEach((id) => world.add(id, id))
  world.forcedRoles.set('a', 'impostor')
  world.start()
  return { world, players: (world as unknown as Internals).players }
}

const doAll = (world: World, players: Internals['players'], id: string) => {
  const player = players.get(id)!
  player.tasks.forEach((task) => {
    task.stations.forEach(({ x, y }) => {
      Object.assign(player, { x, y })
      world.act(id, { kind: 'completeTask', id: task.id })
    })
  })
}

describe('tasks', () => {
  it('puts every station within reach', () => {
    DEFAULT_BUILDING.templates
      .flatMap((t) => t.stations)
      .forEach((station) => {
        expect(collides(DEFAULT_BUILDING, station.x, station.y)).toBe(false)
        expect(findPath(DEFAULT_BUILDING, DEFAULT_BUILDING.spawn, station).length).toBeGreaterThan(0)
      })
  })

  it('gives every player tasks worth exactly the same points', () => {
    const total = (tasks: Task[]) => tasks.reduce((sum, task) => sum + pointsOf(task) * task.stations.length, 0)
    SETTING_CHOICES.taskCount.forEach((count) => {
      for (let i = 0; i < 30; i++) {
        expect(total(assignTasks(DEFAULT_BUILDING, budgetOf(count), Math.random, false))).toBe(budgetOf(count))
        expect(total(assignTasks(DEFAULT_BUILDING, budgetOf(count), Math.random, true))).toBe(budgetOf(count))
      }
    })
  })

  it('only counts a task done at its station', () => {
    const { world, players } = startRound()
    const [task] = players.get('b')!.tasks
    world.act('b', { kind: 'completeTask', id: task.id })
    expect(world.snapshotFor('b').progress).toBe(0)
  })

  it('ignores the impostor', () => {
    const { world, players } = startRound()
    doAll(world, players, 'a')
    expect(world.snapshotFor('a').progress).toBe(0)
  })

  it('gives the crew the win once every task is done, ghosts included', () => {
    const { world, players } = startRound()
    players.get('b')!.alive = false
    ;['b', 'c', 'd'].forEach((id) => doAll(world, players, id))
    expect(world.snapshotFor('a').winner).toBe('crewmate')
  })

  it('lets bots finish their tasks', () => {
    const world = new World()
    for (let i = 0; i < 4; i++) world.addBot()
    world.add('human', 'human')
    world.forcedRoles.set('human', 'impostor')
    world.start()
    for (let i = 0; i < 6000 && world.phase !== 'ended'; i++) {
      world.step(0.1)
      if (world.phase === 'meeting') world.act('human', { kind: 'vote', target: null })
    }
    expect(world.snapshotFor('human').winner).toBe('crewmate')
  })
})

describe('practice in the lobby', () => {
  const lobby = () => {
    const world = new World()
    world.add('a', 'a')
    return { world, player: (world as unknown as Internals).players.get('a')! }
  }

  it('offers every station and never validates them', () => {
    const { world, player } = lobby()
    const stations = DEFAULT_BUILDING.templates.flatMap((template) => template.stations)
    expect(world.snapshotFor('a').tasks.map((task) => task.station)).toEqual(stations)
    const before = world.snapshotFor('a').tasks
    stations.forEach(({ x, y }) => {
      Object.assign(player, { x, y })
      const { actions } = world.snapshotFor('a')
      expect(actions.use).not.toBeNull()
      world.act('a', { kind: 'completeTask', id: actions.use! })
    })
    expect(world.snapshotFor('a').tasks).toEqual(before)
    expect(world.snapshotFor('a').progress).toBe(0)
  })
})
