import { describe, expect, it } from 'vitest'
import { BUILDINGS, type Building, compile, fromJson } from '../building/building'
import { FIXTURE } from '../building/building.fixture'
import type { BuildingJson } from '../building/buildingSchema'
import manor from '../building/buildings/manor.json'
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
  ;(world as unknown as { current: Building }).current = FIXTURE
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

  it('close on both sides of the outline when slanted', () => {
    const building = compile(
      fromJson({
        ...(manor as unknown as BuildingJson),
        spawnRoom: 'west',
        rooms: {
          west: {
            points: [
              [2, 2],
              [9, 2],
              [11, 10],
              [2, 10],
            ],
          },
          east: {
            points: [
              [15, 2],
              [22, 2],
              [22, 10],
              [15, 10],
            ],
          },
        },
        corridors: [
          {
            points: [
              [9.5, 4],
              [15, 4],
              [15, 8],
              [10.5, 8],
            ],
          },
        ],
        doors: [{ room: 'west', from: [9.5, 4], to: [10.5, 8] }],
        templates: [],
        passages: [],
        sabotage: { lights: [], boiler: [], communications: [] },
        furnishings: [],
        cameras: [],
        screens: [],
      }),
    )
    const [west, east] = [building.rooms.west!, building.rooms.east!].map(centerOf)
    expect(findPath(building, west!, east!)).not.toEqual([])
    expect(findPath(building, west!, east!, shutBy('west', building))).toEqual([])
  })

  it('close when set in the middle of a cell', () => {
    const rect = (x: number, y: number, width: number, height: number) => ({
      points: [
        [x, y],
        [x + width, y],
        [x + width, y + height],
        [x, y + height],
      ] as [number, number][],
    })
    const building = compile(
      fromJson({
        ...(manor as unknown as BuildingJson),
        spawnRoom: 'north',
        rooms: { north: rect(2, 2, 6, 4.5), south: rect(2, 9, 6, 4) },
        corridors: [rect(4, 6.5, 2, 2.5)],
        doors: [{ room: 'north', from: [4, 6.5], to: [6, 6.5] }],
        templates: [],
        passages: [],
        sabotage: { lights: [], boiler: [], communications: [] },
        furnishings: [],
        screens: [],
      }),
    )
    const south = { x: 5, y: 11 }
    expect(findPath(building, building.spawn, south).length).toBeGreaterThan(0)
    expect(doorsOf('north', building)).toHaveLength(2)
    expect(findPath(building, building.spawn, south, shutBy('north', building))).toEqual([])
  })

  it('block passage and sight', () => {
    const shut = shutBy('library', FIXTURE)
    const inside = { x: 9.5, y: 4.5 }
    const beyond = { x: 11.5, y: 4.5 }
    expect(canSee(FIXTURE, inside, beyond)).toBe(true)
    expect(canSee(FIXTURE, inside, beyond, undefined, shut)).toBe(false)
    expect(collides(FIXTURE, 10.5, 4.5)).toBe(false)
    expect(collides(FIXTURE, 10.5, 4.5, shut)).toBe(true)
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
    expect(collides(FIXTURE, players.get('ann')!.x, 4.5, shutBy('library', FIXTURE))).toBe(false)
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
