import { describe, expect, it } from 'vitest'
import { MIN_PLAYERS } from '../core/config'
import { MAX_REAL_PLAYERS } from './limits'
import { house, reload } from './realWorld.fixture'

describe('real-life lobby', () => {
  it('seats up to twelve humans and refuses the next one', () => {
    const world = house(MAX_REAL_PLAYERS)
    expect(world.add('late', 'Late')).toBe(false)
    expect(world.snapshotFor('p0').roster).toHaveLength(MAX_REAL_PLAYERS)
  })

  it('does not start a round with too few players', () => {
    const world = house(MIN_PLAYERS - 1)
    world.start()
    expect(world.phase).toBe('lobby')
  })

  it('keeps the place of an away player without limit, until the host removes them', () => {
    const world = house(5)
    world.disconnect('p2')
    for (let minute = 0; minute < 60; minute++) world.step(60)
    expect(world.snapshotFor('p0').roster.find(({ id }) => id === 'p2')).toMatchObject({ connected: false })
    world.remove('p1')
    world.remove('p2')
    expect(world.snapshotFor('p0').roster.map(({ id }) => id)).toEqual(['p0', 'p1', 'p3', 'p4'])
  })

  it('lets a returning player take their place back', () => {
    const world = house(4)
    world.disconnect('p1')
    world.reconnect('p1')
    expect(world.snapshotFor('p1').roster[1]).toMatchObject({ id: 'p1', connected: true })
  })

  it('has a successor by default, who is never the host', () => {
    const world = house(4)
    expect(world.successor()).toBe('p1')
    world.disconnect('p1')
    expect(world.successor()).toBe('p2')
    world.configure({ hostMigration: false })
    expect(world.successor()).toBeNull()
  })

  it('carries its mode in the snapshot and the save, and survives a restore', () => {
    const world = house(4)
    world.configure({ impostors: 2, scatterSeconds: 60 })
    expect(world.save().mode).toBe('real')
    expect(world.snapshotFor('p0').mode).toBe('real')
    expect(reload(world).snapshotFor('p0')).toEqual(world.snapshotFor('p0'))
  })

  it('refuses settings out of the choices', () => {
    const world = house(4)
    world.configure({ scatterSeconds: 1, boilerSeconds: 45 })
    expect(world.settings).toMatchObject({ scatterSeconds: 30, boilerSeconds: 90 })
  })
})
