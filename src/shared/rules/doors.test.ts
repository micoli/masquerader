import { describe, expect, it } from 'vitest'
import { BUILDINGS, DEFAULT_BUILDING } from '../building/building'
import { doorsOf, shutBy } from '../building/doors'
import { centerOf } from '../building/furnish'
import { DOORS_SECONDS, SABOTAGE_COOLDOWN } from '../core/config'
import type { Player } from '../core/player'
import { World } from '../core/world'
import { collides } from '../space/movement'
import { findPath } from '../space/path'
import { canSee } from '../space/visibility'

const startRound = (doorsSabotage = true) => {
  const world = new World(() => 0.5)
  for (const id of ['ann', 'bob', 'cat', 'dan']) world.add(id, id)
  world.forcedRoles.set('dan', 'impostor')
  world.configure({ doorsSabotage })
  world.start()
  world.step(20)
  const players = (world as unknown as { players: Map<string, Player> }).players
  return { world, players }
}

const close = (world: World, room = 'library') => world.act('dan', { kind: 'closeDoors', room })

describe('doors', () => {
  it.each(Object.values(BUILDINGS))('seal every room of the $id', (candidate) => {
    Object.entries(candidate.rooms).forEach(([name, area]) => {
      const shut = shutBy(name, candidate)
      expect(doorsOf(name, candidate).length, name).toBeGreaterThan(0)
      const outside = Object.entries(candidate.rooms).filter(([other]) => other !== name)
      outside.forEach(([, other]) => expect(findPath(candidate, centerOf(area), centerOf(other), shut), name).toEqual([]))
    })
  })

  it('block passage and sight', () => {
    const shut = shutBy('library', DEFAULT_BUILDING)
    const inside = { x: 9.5, y: 4.5 }
    const beyond = { x: 11.5, y: 4.5 }
    expect(canSee(DEFAULT_BUILDING, inside, beyond)).toBe(true)
    expect(canSee(DEFAULT_BUILDING, inside, beyond, undefined, shut)).toBe(false)
    expect(collides(DEFAULT_BUILDING, 10.5, 4.5)).toBe(false)
    expect(collides(DEFAULT_BUILDING, 10.5, 4.5, shut)).toBe(true)
  })

  it('cannot be shut unless the host turns the sabotage on', () => {
    const { world } = startRound(false)
    close(world)
    expect(world.snapshotFor('ann').doors).toBeNull()
  })

  it('reopen by themselves, then wait for their own cooldown', () => {
    const { world } = startRound()
    close(world)
    expect(world.snapshotFor('ann').doors?.room).toBe('library')
    world.act('dan', { kind: 'sabotage', target: 'lights' })
    expect(world.snapshotFor('ann').sabotage?.kind).toBe('lights')
    world.step(DOORS_SECONDS)
    expect(world.snapshotFor('ann').doors).toBeNull()
    expect(world.snapshotFor('dan').actions.doors).toBe(false)
    world.step(SABOTAGE_COOLDOWN)
    expect(world.snapshotFor('dan').actions.doors).toBe(true)
  })

  it('push whoever stands in a doorway into the room', () => {
    const { world, players } = startRound()
    Object.assign(players.get('ann')!, { x: 10.5, y: 4.5 })
    close(world)
    expect(players.get('ann')).toMatchObject({ x: 9.5, y: 4.5 })
  })

  it.each([
    ['the corridor', 11.1, 11.31],
    ['the room', 9.8, 9.69],
  ])('nudge whoever only brushes them from %s back to that side', (_, from, to) => {
    const { world, players } = startRound()
    Object.assign(players.get('ann')!, { x: from, y: 4.5 })
    close(world)
    expect(players.get('ann')!.x).toBeCloseTo(to)
    expect(collides(DEFAULT_BUILDING, players.get('ann')!.x, 4.5, shutBy('library', DEFAULT_BUILDING))).toBe(false)
  })

  it('open again when a meeting is called', () => {
    const { world, players } = startRound()
    close(world)
    Object.assign(players.get('bob')!, { x: players.get('ann')!.x, y: players.get('ann')!.y })
    players.get('ann')!.alive = false
    ;(world as unknown as { bodies: object[] }).bodies.push({ id: 'ann', x: players.get('bob')!.x, y: players.get('bob')!.y })
    world.act('bob', { kind: 'report' })
    expect(world.phase).toBe('meeting')
    expect(world.snapshotFor('bob').doors).toBeNull()
  })
})
