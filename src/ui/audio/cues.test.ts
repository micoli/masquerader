import { describe, expect, it } from 'vitest'
import { OPENING_KILL_COOLDOWN } from '../../shared/core/config'
import { World } from '../../shared/core/world'
import { cuesBetween } from './cues'

const startRound = () => {
  const world = new World()
  ;['a', 'b', 'c', 'd', 'e'].forEach((id) => world.add(id, id))
  world.forcedRoles.set('a', 'impostor')
  const lobby = world.snapshotFor('a')
  world.start()
  return { world, lobby }
}

describe('cues', () => {
  it('announces the start of a round once', () => {
    const { world, lobby } = startRound()
    const started = world.snapshotFor('a')
    expect(cuesBetween(lobby, started)).toEqual(['start'])
    expect(cuesBetween(started, world.snapshotFor('a'))).toEqual([])
  })

  it('tells the victim and the killer apart', () => {
    const { world } = startRound()
    for (let i = 0; i < (OPENING_KILL_COOLDOWN + 1) * 10; i++) world.step(0.1)
    const players = (world as unknown as { players: Map<string, { x: number; y: number }> }).players
    Object.assign(players.get('b')!, { x: players.get('a')!.x, y: players.get('a')!.y })
    const killer = world.snapshotFor('a')
    const victim = world.snapshotFor('b')
    world.act('a', { kind: 'kill' })
    expect(cuesBetween(killer, world.snapshotFor('a'))).toContain('kill')
    expect(cuesBetween(victim, world.snapshotFor('b'))).toEqual(['death'])
  })
})
