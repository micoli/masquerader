import { describe, expect, it } from 'vitest'
import { useBuilding } from '../building/building'
import type { Player } from '../core/player'
import { World } from '../core/world'
import { sabotageStations } from './sabotage'
import { templates } from './tasks'

const startRound = (communicationsSabotage = true) => {
  const world = new World(() => 0.5)
  for (const id of ['ann', 'bob', 'cat', 'dan']) world.add(id, id)
  world.forcedRoles.set('dan', 'impostor')
  world.configure({ communicationsSabotage, visualTasks: true })
  world.start()
  world.step(20)
  const players = (world as unknown as { players: Map<string, Player> }).players
  return { world, players }
}

const jam = (world: World) => world.act('dan', { kind: 'sabotage', target: 'communications' })

describe('communications sabotage', () => {
  it('is off unless the host turns it on', () => {
    const { world } = startRound(false)
    jam(world)
    expect(world.snapshotFor('ann').sabotage).toBeNull()
  })

  it('stops visual tasks from showing', () => {
    const { world, players } = startRound()
    const template = templates().find((t) => t.kind === 'piano')!
    const ann = players.get('ann')!
    ann.tasks = [{ id: 'seen', ...template, step: 0 }]
    Object.assign(ann, { x: template.stations[0]!.x, y: template.stations[0]!.y })
    Object.assign(players.get('bob')!, { x: ann.x, y: ann.y })
    world.act('ann', { kind: 'work', id: 'seen' })
    const performing = () => world.snapshotFor('bob').players.find((p) => p.id === 'ann')?.performing
    expect(performing()?.kind).toBe('piano')
    jam(world)
    expect(performing()).toBeUndefined()
  })

  it('ends when the building changes in the lobby', () => {
    const world = new World(() => 0.5)
    world.add('ann', 'ann')
    world.configure({ communicationsSabotage: true })
    world.act('ann', { kind: 'practiceRole', role: 'impostor' })
    world.act('ann', { kind: 'sabotage', target: 'communications' })
    expect(world.snapshotFor('ann').sabotage?.kind).toBe('communications')
    world.act('ann', { kind: 'proposeBuilding', id: 'abbey' })
    world.step(0.1)
    expect(world.snapshotFor('ann').building).toBe('abbey')
    expect(world.snapshotFor('ann').sabotage).toBeNull()
    useBuilding('manor')
  })

  it('is repaired by hand at its station', () => {
    const { world, players } = startRound()
    jam(world)
    expect(world.snapshotFor('ann').actions.repair).toBe(false)
    const [station] = sabotageStations('communications')
    Object.assign(players.get('ann')!, { x: station!.x, y: station!.y })
    expect(world.snapshotFor('ann').actions.repair).toBe(true)
    world.act('ann', { kind: 'repair' })
    expect(world.snapshotFor('ann').sabotage).toBeNull()
  })
})
