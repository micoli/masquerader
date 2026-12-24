import { describe, expect, it } from 'vitest'
import { MIN_PLAYERS } from '../core/config'
import { BADGES, badgeText, STATION_IDS, stationText } from './codes'
import { MAX_REAL_PLAYERS, SCAN_ANSWER_SECONDS } from './limits'
import { HOUSE, house, reload, run, scan } from './realWorld.fixture'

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

describe('scans', () => {
  it('names the code read in the lobby', () => {
    const world = house(4)
    expect(scan(world, 'p1', stationText(STATION_IDS[4]!))).toEqual({
      kind: 'code',
      code: { family: 'station', id: STATION_IDS[4], mark: 'station', number: 5 },
    })
    expect(scan(world, 'p1', badgeText(BADGES[0]!))).toMatchObject({ code: { family: 'badge', number: 1 } })
  })

  it('answers a foreign code with the neutral message, after the same delay', () => {
    const world = house(4)
    world.act('p1', { kind: 'scan', text: 'https://example.org' })
    world.act('p2', { kind: 'scan', text: badgeText(BADGES[0]!) })
    run(world, SCAN_ANSWER_SECONDS - 0.1)
    expect([world.snapshotFor('p1').scan, world.snapshotFor('p2').scan]).toEqual([null, null])
    run(world, 0.2)
    expect(world.snapshotFor('p1').scan).toEqual({ id: 1, answer: { kind: 'nothing' } })
    expect(world.snapshotFor('p2').scan?.id).toBe(1)
  })

  it('answers the scanner only', () => {
    const world = house(4)
    scan(world, 'p1', stationText(STATION_IDS[0]!))
    expect(world.snapshotFor('p2').scan).toBeNull()
  })
})

describe('survey of the house', () => {
  const kitchen = { room: ' Kitchen ', use: 'task', task: 'cups' } as const
  const station = STATION_IDS[9]!

  it('only listens to the surveyor, who is the host unless they name someone else', () => {
    const world = house(4)
    world.act('p1', { kind: 'survey', station, entry: kitchen })
    expect(world.snapshotFor('p0').survey?.[station]).toBeUndefined()
    world.nameSurveyor('p1')
    world.act('p0', { kind: 'survey', station, entry: kitchen })
    expect(world.snapshotFor('p0').survey?.[station]).toBeUndefined()
    world.act('p1', { kind: 'survey', station, entry: kitchen })
    expect(world.snapshotFor('p0').survey?.[station]).toEqual({ ...kitchen, room: 'Kitchen' })
    world.act('p1', { kind: 'survey', station, entry: null })
    expect(world.snapshotFor('p0').survey?.[station]).toBeUndefined()
  })

  it('goes back to the host when the surveyor is gone', () => {
    const world = house(4)
    world.nameSurveyor('p1')
    world.disconnect('p1')
    world.remove('p1')
    expect(world.snapshotFor('p0').surveyor).toBe('p0')
  })

  it('keeps a round from starting in a house without a button, and tells why', () => {
    const world = house(4)
    world.survey = {}
    expect(world.snapshotFor('p0').blockers).toEqual(['emergency', 'tasks'])
    world.start()
    expect(world.phase).toBe('lobby')
  })

  it('cannot change during a round, and is there for the successor', () => {
    const world = house(4)
    world.start()
    world.act('p0', { kind: 'survey', station, entry: kitchen })
    expect(world.survey).toEqual(HOUSE)
    expect(reload(world).survey).toEqual(HOUSE)
  })
})
