import { describe, expect, it } from 'vitest'
import { MIN_PLAYERS, OPENING_KILL_COOLDOWN } from '../core/config'
import { noChances } from '../roles/roles'
import { budgetOf } from '../rules/taskDifficulty'
import { difficultyOf } from '../rules/taskKinds'
import { BADGES, badgeText, STATION_IDS, stationText } from './codes'
import { MAX_REAL_PLAYERS, REVEAL_SECONDS, SCAN_ANSWER_SECONDS } from './limits'
import type { RealWorld } from './realWorld'
import { bareHouse, HOUSE, house, idsOf, playing, reload, run, scan } from './realWorld.fixture'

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
    world.survey = {}
    expect(scan(world, 'p1', stationText(STATION_IDS[4]!))).toEqual({
      kind: 'code',
      code: { family: 'station', id: STATION_IDS[4], mark: 'station', number: 5 },
    })
  })

  it('answers a foreign code with the neutral message, after the same delay', () => {
    const world = bareHouse(4)
    world.act('p1', { kind: 'scan', text: 'https://example.org' })
    world.act('p2', { kind: 'scan', text: badgeText(BADGES[0]!) })
    run(world, SCAN_ANSWER_SECONDS - 0.1)
    expect([world.snapshotFor('p1').scan, world.snapshotFor('p2').scan]).toEqual([null, null])
    run(world, 0.2)
    expect(world.snapshotFor('p1').scan).toEqual({ id: 1, answer: { kind: 'nothing' } })
    expect(world.snapshotFor('p2').scan?.id).toBe(1)
  })

  it('answers the scanner only', () => {
    const world = bareHouse(4)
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

describe('badges', () => {
  const badgeOf = (world: RealWorld, id: string) => world.snapshotFor('p0').roster.find((player) => player.id === id)?.badge

  it('binds a badge to one player, who may change it for a free one', () => {
    const world = bareHouse(4)
    expect(scan(world, 'p1', badgeText(BADGES[4]!))).toEqual({ kind: 'badge', number: 5, taken: false })
    expect(scan(world, 'p2', badgeText(BADGES[4]!))).toEqual({ kind: 'badge', number: 5, taken: true })
    expect([badgeOf(world, 'p1'), badgeOf(world, 'p2')]).toEqual([5, null])
    scan(world, 'p1', badgeText(BADGES[0]!))
    scan(world, 'p2', badgeText(BADGES[4]!))
    expect([badgeOf(world, 'p1'), badgeOf(world, 'p2')]).toEqual([1, 5])
  })

  it('keeps the round from starting until everyone wears one', () => {
    const world = bareHouse(4)
    expect(world.snapshotFor('p0').blockers).toEqual(['badges'])
    world.start()
    expect(world.phase).toBe('lobby')
  })

  it('stays from one round to the next, and is free again once its player is removed', () => {
    const world = playing(5)
    world.backToLobby()
    expect(badgeOf(world, 'p4')).toBe(5)
    world.disconnect('p4')
    world.remove('p4')
    expect(scan(world, 'p1', badgeText(BADGES[4]!))).toMatchObject({ taken: false })
  })

  it('cannot change during a round', () => {
    const world = playing(4)
    expect(scan(world, 'p1', badgeText(BADGES[9]!))).toEqual({ kind: 'nothing' })
    expect(badgeOf(world, 'p1')).toBe(2)
  })
})

describe('start of a round', () => {
  it('shows the roles, scatters the players, then lets them play', () => {
    const world = house(4)
    world.start()
    expect(world.snapshotFor('p1')).toMatchObject({ phase: 'reveal', seconds: REVEAL_SECONDS })
    run(world, REVEAL_SECONDS + 0.1)
    expect(world.snapshotFor('p1')).toMatchObject({ phase: 'scatter', seconds: 30 })
    run(world, 30.1)
    expect(world.snapshotFor('p1')).toMatchObject({ phase: 'playing', seconds: null })
  })

  it('only starts the cooldowns after the scatter', () => {
    const world = house(4)
    world.start()
    const [impostor] = idsOf(world, 'impostor')
    const cooldown = () => world.snapshotFor(impostor!).own?.killCooldown
    run(world, REVEAL_SECONDS + 29)
    expect(cooldown()).toBe(OPENING_KILL_COOLDOWN)
    run(world, 6)
    expect(cooldown()).toBeLessThan(OPENING_KILL_COOLDOWN)
  })

  it('tells each player their own role only, and the impostors each other', () => {
    const world = playing(8, { impostors: 2 })
    const impostors = idsOf(world, 'impostor')
    expect(impostors).toHaveLength(2)
    expect(world.snapshotFor(impostors[0]!).own?.partners).toEqual([impostors[1]])
    idsOf(world, 'crewmate').forEach((id) => {
      const { own, ...rest } = world.snapshotFor(id)
      expect(own).toEqual({
        role: 'crewmate',
        fate: 'alive',
        rings: false,
        poison: null,
        special: null,
        lover: null,
        partners: [],
        killCooldown: null,
        tasks: own?.tasks,
        jammed: false,
        power: null,
        notes: [],
        sabotage: null,
      })
      expect(JSON.stringify(rest)).not.toMatch(/impostor"|crewmate/)
    })
  })

  it('never draws a role that needs a place or a sight', () => {
    const world = house(8)
    world.configure({ roles: { ...noChances(), butler: 100, valet: 100, jester: 100 } })
    expect(world.settings.roles).toMatchObject({ butler: 0, valet: 0, jester: 100 })
    world.start()
    const specials = world.snapshotFor('p0').roster.flatMap(({ id }) => world.snapshotFor(id).own?.special ?? [])
    expect(specials).toEqual(['jester'])
  })

  it('resumes the reveal and the scatter where they stood', () => {
    const world = house(4)
    world.start()
    run(world, 5)
    const resumed = reload(world)
    expect(resumed.snapshotFor('p1')).toEqual(world.snapshotFor('p1'))
    run(resumed, 15.1)
    expect(resumed.snapshotFor('p1')).toMatchObject({ phase: 'scatter', seconds: 25 })
    expect(reload(resumed).snapshotFor('p2')).toEqual(resumed.snapshotFor('p2'))
  })

  it('makes whoever comes during a round wait, without a role', () => {
    const world = playing(4)
    world.add('late', 'Late')
    expect(world.snapshotFor('late').own).toBeNull()
    world.backToLobby()
    expect(world.snapshotFor('p0').blockers).toEqual(['badges'])
    expect(world.snapshotFor('p0').own).toBeNull()
  })
})

describe('tasks', () => {
  const nextOf = (world: RealWorld, id: string) => world.snapshotFor(id).own!.tasks.find(({ station }) => station)!

  // Scans the code of the next step and plays its station window.
  const doStep = (world: RealWorld, id: string): void => {
    scan(world, id, stationText(nextOf(world, id).station!))
    world.act(id, { kind: 'completeTask', id: world.snapshotFor(id).open!.id })
  }

  it('gives everyone the same workload, in the stations of the survey', () => {
    const world = playing(6)
    world.snapshotFor('p0').roster.forEach(({ id }) => {
      const { tasks } = world.snapshotFor(id).own!
      expect(tasks.reduce((sum, { kind, steps }) => sum + difficultyOf(kind) * steps, 0)).toBe(budgetOf(4))
      tasks.forEach(({ station, kind, room }) => expect(HOUSE[station!]).toEqual({ room, use: 'task', task: kind }))
    })
  })

  it('opens a station window by scanning its code, and moves the crew progress once it is played', () => {
    const world = playing(4)
    const [worker] = idsOf(world, 'crewmate')
    const { id, kind, station } = nextOf(world, worker!)
    expect(scan(world, worker!, stationText(station!))).toEqual({ kind: 'opened' })
    expect(world.snapshotFor(worker!)).toMatchObject({ open: { id, kind, step: 0, practice: false }, progress: 0 })
    world.act(worker!, { kind: 'completeTask', id })
    expect(world.snapshotFor(worker!).open).toBeNull()
    expect(world.snapshotFor('p0').progress).toBeGreaterThan(0)
  })

  it('refuses a step whose code was not scanned, or whose window was left', () => {
    const world = playing(4)
    const [worker] = idsOf(world, 'crewmate')
    const { id, station } = nextOf(world, worker!)
    world.act(worker!, { kind: 'completeTask', id })
    scan(world, worker!, stationText(station!))
    world.act(worker!, { kind: 'closeTask' })
    world.act(worker!, { kind: 'completeTask', id })
    expect(world.snapshotFor('p0').progress).toBe(0)
  })

  it('answers with the neutral message to a code without a task of the player', () => {
    const world = playing(4)
    const own = world.snapshotFor('p1').own!.tasks.map(({ station }) => station)
    const foreign = STATION_IDS.find((id) => !own.includes(id))!
    expect(scan(world, 'p1', stationText(foreign))).toEqual({ kind: 'nothing' })
  })

  it('lets an impostor play their own list, which never counts', () => {
    const world = playing(4)
    const [impostor] = idsOf(world, 'impostor')
    doStep(world, impostor!)
    expect(world.snapshotFor(impostor!).own!.tasks.filter(({ station }) => !station)).toHaveLength(1)
    expect(world.snapshotFor(impostor!).progress).toBe(0)
  })

  it('takes two codes in order for a delivery', () => {
    const world = house(4)
    const [from, to] = STATION_IDS
    const delivery = { room: 'Hall', use: 'task', task: 'delivery' } as const
    world.survey = { ...HOUSE, [from!]: delivery, [to!]: delivery }
    world.configure({ taskCount: 6 })
    world.start()
    run(world, REVEAL_SECONDS + 31)
    const carrier = world
      .snapshotFor('p0')
      .roster.find(({ id }) => world.snapshotFor(id).own!.tasks.some(({ kind }) => kind === 'delivery'))!.id
    const steps = () => world.snapshotFor(carrier).own!.tasks.find(({ kind }) => kind === 'delivery')!.step
    expect(scan(world, carrier, stationText(to!))).toEqual({ kind: 'nothing' })
    ;[from!, to!].forEach((station, done) => {
      expect(scan(world, carrier, stationText(station))).toEqual({ kind: 'opened' })
      world.act(carrier, { kind: 'completeTask', id: world.snapshotFor(carrier).open!.id })
      expect(steps()).toBe(done + 1)
    })
  })

  it('tries a station window in the lobby, without any effect', () => {
    const world = house(4)
    expect(scan(world, 'p1', stationText(STATION_IDS[0]!))).toEqual({ kind: 'opened' })
    expect(world.snapshotFor('p1').open).toEqual({ id: STATION_IDS[0], kind: 'wires', step: 0, practice: true })
    world.act('p1', { kind: 'completeTask', id: STATION_IDS[0]! })
    expect(world.snapshotFor('p1').progress).toBe(0)
    world.start()
    expect(world.snapshotFor('p1').open).toBeNull()
  })

  it('resumes a round in the middle of a task', () => {
    const world = playing(4)
    const [worker] = idsOf(world, 'crewmate')
    doStep(world, worker!)
    scan(world, worker!, stationText(nextOf(world, worker!).station!))
    const resumed = reload(world)
    expect(resumed.snapshotFor(worker!)).toEqual(world.snapshotFor(worker!))
    const before = resumed.snapshotFor('p0').progress
    resumed.act(worker!, { kind: 'completeTask', id: resumed.snapshotFor(worker!).open!.id })
    expect(resumed.snapshotFor('p0').progress).toBeGreaterThan(before)
  })
})
