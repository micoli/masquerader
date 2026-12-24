import { describe, expect, it } from 'vitest'
import { OPENING_SABOTAGE_COOLDOWN, SABOTAGE_COOLDOWN } from '../core/config'
import { stationText } from './codes'
import {
  BOILER_A,
  BOILER_B,
  badgeOf,
  COMMUNICATIONS,
  EMERGENCY,
  fateOf,
  gatherAndTalk,
  HOUSE,
  holdMeeting,
  house,
  idsOf,
  playing,
  reload,
  run,
  scan,
  scatterAgain,
} from './realWorld.fixture'
import type { RealSabotage } from './types'

const [CODE_A, CODE_B, RADIO] = [BOILER_A, BOILER_B, COMMUNICATIONS].map(stationText) as [string, string, string]

const sabotaged = (kind: RealSabotage, settings = {}) => {
  const world = playing(6, { communicationsSabotage: true, ...settings })
  run(world, 15)
  const [impostor] = idsOf(world, 'impostor')
  const [first, second, third] = idsOf(world, 'crewmate')
  world.act(impostor!, { kind: 'sabotage', sabotage: kind })
  return { world, impostor: impostor!, first: first!, second: second!, third: third! }
}

describe('boiler', () => {
  it('is repaired by two players, each on a code, in any order', () => {
    const { world, first, second } = sabotaged('boiler')
    expect(world.snapshotFor(first).sabotage).toMatchObject({ kind: 'boiler', seconds: 90, codes: [{ room: 'Cellar' }, { room: 'Attic' }] })
    expect(scan(world, first, CODE_B)).toEqual({ kind: 'repairing' })
    run(world, 20)
    expect(world.snapshotFor(second).sabotage?.codes.map(({ scanned }) => scanned)).toEqual([false, true])
    expect(scan(world, second, CODE_A)).toEqual({ kind: 'repairing' })
    expect(world.snapshotFor(second).sabotage).toBeNull()
  })

  it('is not repaired by one player alone, and blows up', () => {
    const { world, first } = sabotaged('boiler', { boilerSeconds: 60 })
    scan(world, first, CODE_A)
    scan(world, first, CODE_B)
    expect(world.snapshotFor(first).sabotage).not.toBeNull()
    run(world, 60)
    expect(world.snapshotFor(first)).toMatchObject({ phase: 'ended', outcome: { winner: 'impostor', summary: { cause: 'boiler' } } })
  })

  it('locks the emergency button, but a report repairs it', () => {
    const { world, impostor, first, second, third } = sabotaged('boiler')
    expect(scan(world, first, stationText(EMERGENCY))).toEqual({ kind: 'nothing' })
    scan(world, impostor, badgeOf(third))
    scan(world, second, badgeOf(third))
    world.act(second, { kind: 'report' })
    expect(world.snapshotFor(first)).toMatchObject({ phase: 'gathering', sabotage: null })
  })

  it('refuses its codes without a sabotage', () => {
    const world = playing(4)
    expect(scan(world, 'p1', CODE_A)).toEqual({ kind: 'nothing' })
  })

  it('resumes the countdown and the codes already scanned', () => {
    const { world, first, second } = sabotaged('boiler')
    scan(world, first, CODE_A)
    const resumed = reload(world)
    expect(resumed.snapshotFor(second)).toEqual(world.snapshotFor(second))
    scan(resumed, second, CODE_B)
    expect(resumed.snapshotFor(second).sabotage).toBeNull()
  })
})

describe('communications', () => {
  it('hide the tasks and the progress until someone scans the repair code', () => {
    const { world, first, second } = sabotaged('communications')
    expect(world.snapshotFor(first)).toMatchObject({ progress: 0, own: { jammed: true, tasks: [] } })
    expect(scan(world, second, RADIO)).toEqual({ kind: 'repaired' })
    expect(world.snapshotFor(first).own!.tasks.length).toBeGreaterThan(0)
  })

  it('still let the tasks count', () => {
    const world = playing(6, { communicationsSabotage: true })
    run(world, 15)
    const [impostor] = idsOf(world, 'impostor')
    const [worker] = idsOf(world, 'crewmate')
    const { station, id } = world.snapshotFor(worker!).own!.tasks[0]!
    world.act(impostor!, { kind: 'sabotage', sabotage: 'communications' })
    expect(scan(world, worker!, stationText(station!))).toEqual({ kind: 'opened' })
    world.act(worker!, { kind: 'completeTask', id })
    scan(world, worker!, RADIO)
    expect(world.snapshotFor(worker!).progress).toBeGreaterThan(0)
  })

  it('stay down through a meeting', () => {
    const { world, first } = sabotaged('communications')
    scan(world, first, stationText(EMERGENCY))
    holdMeeting(world)
    scatterAgain(world)
    expect(reload(world).snapshotFor(first).own?.jammed).toBe(true)
  })
})

describe('sabotages', () => {
  it('are offered to impostors only, one at a time, after a cooldown', () => {
    const world = playing(6, { communicationsSabotage: true })
    const [impostor] = idsOf(world, 'impostor')
    const [crewmate, mate] = idsOf(world, 'crewmate')
    const offer = () => world.snapshotFor(impostor!).own?.sabotage
    expect(world.snapshotFor(crewmate!).own?.sabotage).toBeNull()
    expect(offer()).toMatchObject({ ready: [] })
    run(world, OPENING_SABOTAGE_COOLDOWN)
    expect(offer()).toEqual({ ready: ['boiler', 'communications'], cooldown: 0 })
    world.act(crewmate!, { kind: 'sabotage', sabotage: 'boiler' })
    expect(world.snapshotFor(crewmate!).sabotage).toBeNull()
    world.act(impostor!, { kind: 'sabotage', sabotage: 'boiler' })
    expect(offer()?.ready).toEqual([])
    scan(world, crewmate!, CODE_A)
    scan(world, mate!, CODE_B)
    expect(offer()?.cooldown).toBe(SABOTAGE_COOLDOWN)
  })

  it('need their repair codes in the survey, and the setting for the communications', () => {
    const world = house(4)
    const { [BOILER_B]: _, ...noBoiler } = HOUSE
    world.survey = noBoiler
    world.start()
    run(world, 62)
    const [impostor] = idsOf(world, 'impostor')
    expect(world.snapshotFor(impostor!).own?.sabotage).toEqual({ ready: [], cooldown: 0 })
  })

  it('stay open to a dead impostor, once their death is known', () => {
    const world = playing(9, { impostors: 2 })
    run(world, 15)
    const [first] = idsOf(world, 'impostor')
    const [caller] = idsOf(world, 'crewmate')
    scan(world, caller!, stationText(EMERGENCY))
    gatherAndTalk(world)
    holdMeeting(world, first)
    scatterAgain(world)
    run(world, 15)
    expect(fateOf(world, first!)).toBe('ghost')
    world.act(first!, { kind: 'sabotage', sabotage: 'boiler' })
    expect(world.snapshotFor(caller!).sabotage).toMatchObject({ kind: 'boiler' })
  })
})
