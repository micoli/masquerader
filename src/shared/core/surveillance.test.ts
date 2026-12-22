import { describe, expect, it } from 'vitest'
import { DEFAULT_BUILDING } from '../building/building'
import { angleOf } from '../building/furnish'
import { Sabotage } from '../rules/sabotage'
import { UNLIMITED_SIGHT_RANGE } from './config'
import type { Player } from './player'
import type { Settings } from './settings'
import { World } from './world'

const SCREEN = DEFAULT_BUILDING.screens[0]!
const CAMERA = DEFAULT_BUILDING.cameras[0]!
// A point that far from the camera, at that angle of the direction it hangs in.
const ahead = (distance: number, degrees = 0) => {
  const angle = angleOf(CAMERA.turn) + (degrees * Math.PI) / 180
  return { x: CAMERA.x + Math.sin(angle) * distance, y: CAMERA.y + Math.cos(angle) * distance }
}
const FILMED = ahead(3.5)

const startRound = (changes: Partial<Settings> = {}) => {
  const world = new World(() => 0.5)
  for (const id of ['ann', 'bob', 'cat', 'dan']) world.add(id, id)
  world.forcedRoles.set('dan', 'impostor')
  world.configure({ surveillance: true, ...changes })
  world.start()
  const players = (world as unknown as { players: Map<string, Player> }).players
  Object.assign(players.get('ann')!, { x: SCREEN.x, y: SCREEN.y })
  Object.assign(players.get('bob')!, FILMED)
  return { world, players }
}

const watch = (world: World, camera: number | null = CAMERA.index) => world.act('ann', { kind: 'watch', camera })

const filmed = (world: World) => world.snapshotFor('ann').surveillance?.players.map(({ id }) => id)

describe('surveillance', () => {
  it('sends what the watched camera sees, apart from what the watcher sees', () => {
    const { world } = startRound()
    expect(world.snapshotFor('ann').surveillance).toBeNull()
    watch(world)
    expect(filmed(world)).toContain('bob')
    expect(world.snapshotFor('ann').players.map(({ id }) => id)).not.toContain('bob')
  })

  it('never films a ghost or a hidden player', () => {
    const { world, players } = startRound()
    watch(world)
    players.get('bob')!.alive = false
    expect(filmed(world)).not.toContain('bob')
    Object.assign(players.get('bob')!, { alive: true, vent: DEFAULT_BUILDING.vents[0] })
    expect(filmed(world)).not.toContain('bob')
  })

  it('lets ghosts watch, but not the lost', () => {
    const { world, players } = startRound()
    players.get('ann')!.alive = false
    watch(world)
    expect(filmed(world)).toContain('bob')
    Object.assign(players.get('ann')!, { alive: true, infected: 1e6 })
    watch(world)
    expect(world.snapshotFor('ann').surveillance).toBeNull()
  })

  it('refuses to watch away from a screen or an unknown camera', () => {
    const { world, players } = startRound()
    watch(world, 99)
    expect(filmed(world)).toBeUndefined()
    Object.assign(players.get('ann')!, FILMED)
    watch(world)
    expect(filmed(world)).toBeUndefined()
  })

  it('stops on leaving the screen', () => {
    const { world, players } = startRound()
    watch(world)
    Object.assign(players.get('ann')!, FILMED)
    world.step(1 / 30)
    expect(players.get('ann')!.watching).toBeNull()
  })

  it('stops on a meeting', () => {
    const { world, players } = startRound()
    watch(world)
    Object.assign(players.get('cat')!, DEFAULT_BUILDING.spawn)
    for (let i = 0; i < 20 * 30; i++) world.step(1 / 30)
    world.act('cat', { kind: 'emergency' })
    expect(world.snapshotFor('ann').phase).toBe('meeting')
    expect(players.get('ann')!.watching).toBeNull()
  })

  it('survives a host migration', () => {
    const { world } = startRound()
    watch(world)
    expect(filmed(World.restore(world.save()))).toContain('bob')
  })

  it('loses and finds a player as the camera sweeps', () => {
    const { world, players } = startRound()
    watch(world)
    Object.assign(players.get('bob')!, ahead(2, 55))
    const seen = new Set<boolean>()
    for (let second = 0; second < 8; second++) {
      ;(world as unknown as { clock: number }).clock = second
      seen.add(filmed(world)!.includes('bob'))
    }
    expect([...seen].sort()).toEqual([false, true])
  })

  it('does nothing unless the host turns it on, except in the lobby', () => {
    const { world, players } = startRound()
    world.backToLobby()
    world.configure({ surveillance: false })
    Object.assign(players.get('ann')!, { x: SCREEN.x, y: SCREEN.y })
    watch(world)
    expect(world.snapshotFor('ann').surveillance).not.toBeNull()
    world.start()
    Object.assign(players.get('ann')!, { x: SCREEN.x, y: SCREEN.y })
    watch(world)
    expect(world.snapshotFor('ann').surveillance).toBeNull()
    expect(world.snapshotFor('ann').actions.screen).toBe(false)
  })

  it('tells everyone which cameras are watched, until they stop', () => {
    const { world } = startRound()
    expect(world.snapshotFor('bob').watched).toEqual([])
    watch(world)
    expect(world.snapshotFor('bob').watched).toEqual([CAMERA.index])
    watch(world, null)
    expect(world.snapshotFor('bob').watched).toEqual([])
  })

  const sabotage = (world: World, kind: 'communications' | 'lights') => {
    ;(world as unknown as { sabotage: Sabotage }).sabotage = new Sabotage(kind)
  }

  it('sends nothing filmed during the communications sabotage', () => {
    const { world } = startRound()
    watch(world)
    sabotage(world, 'communications')
    expect(filmed(world)).toEqual([])
  })

  it('sees less far in the dark, for impostors too', () => {
    const { world, players } = startRound()
    watch(world)
    const lit = world.snapshotFor('ann').surveillance!.range
    sabotage(world, 'lights')
    players.get('ann')!.role = 'impostor'
    expect(world.snapshotFor('ann').surveillance!.range).toBeLessThan(lit)
    expect(filmed(world)).not.toContain('bob')
  })

  it('sees without range limit when the host lifts it, even in the dark', () => {
    const { world } = startRound({ cameraSightLimit: false })
    watch(world)
    sabotage(world, 'lights')
    expect(world.snapshotFor('ann').surveillance!.range).toBe(UNLIMITED_SIGHT_RANGE)
  })
})
