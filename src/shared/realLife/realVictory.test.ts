import { describe, expect, it } from 'vitest'
import { noChances } from '../roles/roles'
import { STATION_IDS, stationText } from './codes'
import type { RealWorld } from './realWorld'
import { badgeOf, EMERGENCY, holdMeeting, idsOf, playing, reload, run, scan } from './realWorld.fixture'

const finishTasks = (world: RealWorld, id: string): void => {
  for (;;) {
    const next = world.snapshotFor(id).own?.tasks.find(({ station }) => station)
    if (!next || world.phase !== 'playing') return
    scan(world, id, stationText(next.station!))
    world.act(id, { kind: 'completeTask', id: next.id })
  }
}

const summaryOf = (world: RealWorld, id: string) => world.snapshotFor('p0').outcome!.summary.players.find((player) => player.id === id)!

describe('end of a real-life round', () => {
  it('goes to the crew once every task is done, those of an away player included', () => {
    const world = playing(4)
    const [first, ...others] = idsOf(world, 'crewmate')
    world.disconnect(first!)
    others.forEach((id) => finishTasks(world, id))
    expect(world.phase).toBe('playing')
    world.reconnect(first!)
    finishTasks(world, first!)
    const { phase, outcome } = world.snapshotFor(first!)
    expect({ phase, winner: outcome?.winner, cause: outcome?.summary.cause }).toEqual({
      phase: 'ended',
      winner: 'crewmate',
      cause: 'tasks',
    })
    expect(summaryOf(world, first!)).toMatchObject({ won: true, titles: ['worker'], steps: summaryOf(world, first!).totalSteps })
    expect(summaryOf(world, first!).scoreLines).toMatchObject({ victory: 10 })
  })

  it('goes to the crew once the last impostor is ejected', () => {
    const world = playing(5)
    run(world, 15)
    const [impostor] = idsOf(world, 'impostor')
    const [caller] = idsOf(world, 'crewmate')
    scan(world, caller!, stationText(EMERGENCY))
    holdMeeting(world, impostor)
    expect(world.snapshotFor('p0')).toMatchObject({ phase: 'ended', outcome: { winner: 'crewmate', summary: { cause: 'ejection' } } })
    expect(summaryOf(world, impostor!)).toMatchObject({ fate: 'ejected', won: false })
    expect(summaryOf(world, caller!)).toMatchObject({ rightVotes: 1, titles: ['detective'], scoreLines: { votes: 8 } })
  })

  it('goes to the impostors once they are as many as the living crew', () => {
    const world = playing(4)
    const [killer] = idsOf(world, 'impostor')
    const [first, second, last] = idsOf(world, 'crewmate')
    run(world, 30)
    scan(world, killer!, badgeOf(first!))
    run(world, 30)
    scan(world, killer!, badgeOf(second!))
    expect(world.snapshotFor(last!)).toMatchObject({ phase: 'ended', outcome: { winner: 'impostor', summary: { cause: 'parity' } } })
    expect(summaryOf(world, killer!)).toMatchObject({ kills: 2, won: true, titles: [] })
    expect(summaryOf(world, first!)).toMatchObject({ fate: 'killed', killer })
  })

  it('goes to the jester who gets ejected', () => {
    const world = playing(7, { roles: { ...noChances(), jester: 100 }, impostors: 1 })
    const jester = world.snapshotFor('p0').roster.find(({ id }) => world.snapshotFor(id).own?.special === 'jester')!.id
    run(world, 15)
    scan(world, jester === 'p1' ? 'p2' : 'p1', stationText(EMERGENCY))
    holdMeeting(world, jester)
    expect(world.snapshotFor('p0').outcome?.winner).toBe('jester')
    expect(summaryOf(world, jester)).toMatchObject({ won: true })
  })

  it('counts a removed player as a deserter', () => {
    const world = playing(5)
    const gone = [...idsOf(world, 'impostor'), ...idsOf(world, 'crewmate')].find((id) => id !== 'p0')!
    const impostor = idsOf(world, 'impostor').includes(gone)
    world.disconnect(gone)
    world.remove(gone)
    expect(world.phase).toBe(impostor ? 'ended' : 'playing')
    world.snapshotFor('p0').roster.forEach(({ id }) => expect(id).not.toBe(gone))
  })

  it('tells nothing of the round before its end, and nothing happens after', () => {
    const world = playing(4)
    expect(world.snapshotFor('p1').outcome).toBeNull()
    idsOf(world, 'crewmate').forEach((id) => finishTasks(world, id))
    const resumed = reload(world)
    expect(resumed.snapshotFor('p1')).toEqual(world.snapshotFor('p1'))
    expect(scan(resumed, 'p1', stationText(STATION_IDS[0]!))).toEqual({ kind: 'nothing' })
  })

  it('goes back to a lobby that keeps the badges and the survey', () => {
    const world = playing(4)
    idsOf(world, 'crewmate').forEach((id) => finishTasks(world, id))
    world.backToLobby()
    expect(world.snapshotFor('p1')).toMatchObject({ phase: 'lobby', outcome: null, blockers: [], own: null })
    expect(world.snapshotFor('p1').roster.map(({ badge }) => badge)).toEqual([1, 2, 3, 4])
    world.start()
    expect(world.phase).toBe('reveal')
  })
})
