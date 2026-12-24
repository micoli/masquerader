import { describe, expect, it } from 'vitest'
import { STATION_IDS, stationText } from './codes'
import { GATHERING_SECONDS } from './limits'
import type { RealWorld } from './realWorld'
import { badgeOf, fateOf, idsOf, playing, reload, run, scan } from './realWorld.fixture'

const NOTHING = { kind: 'nothing' }

// A round whose impostor may kill, with the ids of both teams.
const ready = (players = 6, settings = {}) => {
  const world = playing(players, settings)
  run(world, 30)
  const [killer, partner] = idsOf(world, 'impostor')
  const [victim, witness, other] = idsOf(world, 'crewmate')
  return { world, killer: killer!, partner: partner!, victim: victim!, witness: witness!, other: other! }
}

const publicPart = (world: RealWorld, id: string) => {
  const { own: _own, scan: _scan, ...rest } = world.snapshotFor(id)
  return rest
}

describe('kill by scanning a badge', () => {
  it('kills a living player who is not an impostor, once the cooldown is over', () => {
    const { world, killer, victim, witness } = ready()
    expect(scan(world, killer, badgeOf(victim))).toEqual({ kind: 'killed' })
    expect(fateOf(world, victim)).toBe('fallen')
    expect(scan(world, killer, badgeOf(witness))).toEqual(NOTHING)
    run(world, world.settings.killCooldown)
    expect(scan(world, killer, badgeOf(witness))).toEqual({ kind: 'killed' })
  })

  it('answers every refusal alike', () => {
    const { world, killer, partner, victim, witness } = ready(8, { impostors: 2 })
    expect(scan(world, killer, badgeOf(partner))).toEqual(NOTHING)
    expect(scan(world, witness, badgeOf(victim))).toEqual(NOTHING)
    expect(scan(world, killer, badgeOf(killer))).toEqual(NOTHING)
    expect(scan(world, killer, badgeOf('p11'))).toEqual(NOTHING)
    expect(scan(playing(6), killer, badgeOf(victim))).toEqual(NOTHING)
    expect(['alive', 'alive']).toEqual([fateOf(world, partner), fateOf(world, victim)])
  })

  it('only tells the victim', () => {
    const { world, killer, victim, witness } = ready()
    const before = publicPart(world, witness)
    scan(world, killer, badgeOf(victim))
    expect(publicPart(world, witness)).toEqual(before)
  })

  it('reaches a player whose phone is locked', () => {
    const { world, killer, victim, witness } = ready()
    world.disconnect(victim)
    expect(scan(world, killer, badgeOf(victim))).toEqual({ kind: 'killed' })
    expect(scan(world, witness, badgeOf(victim))).toEqual({ kind: 'body' })
  })

  it('stops the victim from doing anything until the next meeting, then lets the ghost work', () => {
    const { world, killer, victim, witness } = ready()
    const { station } = world.snapshotFor(victim).own!.tasks[0]!
    scan(world, killer, badgeOf(victim))
    expect(scan(world, victim, stationText(station!))).toEqual(NOTHING)
    expect(scan(world, victim, badgeOf(witness))).toEqual(NOTHING)
    scan(world, witness, badgeOf(victim))
    world.act(witness, { kind: 'report' })
    expect(fateOf(world, victim)).toBe('ghost')
    run(world, GATHERING_SECONDS + world.settings.scatterSeconds + 1)
    expect(scan(world, victim, stationText(station!))).toEqual({ kind: 'opened' })
  })

  it('closes the station window of the victim', () => {
    const { world, killer, victim } = ready()
    scan(world, victim, stationText(world.snapshotFor(victim).own!.tasks[0]!.station!))
    scan(world, killer, badgeOf(victim))
    expect(world.snapshotFor(victim).open).toBeNull()
  })
})

describe('report by scanning a badge', () => {
  it('asks to confirm, then calls everyone to the emergency button', () => {
    const { world, killer, victim, witness } = ready()
    scan(world, killer, badgeOf(victim))
    expect(scan(world, witness, badgeOf(victim))).toEqual({ kind: 'body' })
    expect(world.snapshotFor(witness).found).toBe(victim)
    expect(world.phase).toBe('playing')
    world.act(witness, { kind: 'report' })
    const seen = world.snapshotFor(killer)
    expect(seen).toMatchObject({ phase: 'gathering', call: { caller: witness, body: victim, room: 'Living room' } })
    expect(seen.roster.filter(({ dead }) => dead).map(({ id }) => id)).toEqual([victim])
  })

  it('does nothing without a body just found', () => {
    const { world, killer, victim, witness, other } = ready()
    world.act(witness, { kind: 'report' })
    scan(world, killer, badgeOf(victim))
    scan(world, witness, badgeOf(victim))
    world.act(witness, { kind: 'leaveBody' })
    world.act(witness, { kind: 'report' })
    world.act(other, { kind: 'report' })
    expect(world.phase).toBe('playing')
  })

  it('ignores a player whose death is already known', () => {
    const { world, killer, victim, witness, other } = ready()
    scan(world, killer, badgeOf(victim))
    scan(world, witness, badgeOf(victim))
    world.act(witness, { kind: 'report' })
    run(world, GATHERING_SECONDS + world.settings.scatterSeconds + 1)
    expect(scan(world, other, badgeOf(victim))).toEqual(NOTHING)
  })

  it('freezes everything during the gathering, then restarts the cooldowns', () => {
    const { world, killer, victim, witness, other } = ready()
    scan(world, killer, badgeOf(victim))
    scan(world, witness, badgeOf(victim))
    world.act(witness, { kind: 'report' })
    expect(scan(world, killer, badgeOf(other))).toEqual(NOTHING)
    expect(scan(world, other, stationText(STATION_IDS[0]!))).toEqual(NOTHING)
    const { killCooldown } = world.snapshotFor(killer).own!
    run(world, 20)
    expect(world.snapshotFor(killer).own!.killCooldown).toBe(killCooldown)
  })

  it('survives a restore after a kill', () => {
    const { world, killer, victim, witness } = ready()
    scan(world, killer, badgeOf(victim))
    scan(world, witness, badgeOf(victim))
    const resumed = reload(world)
    expect(resumed.snapshotFor(victim)).toEqual(world.snapshotFor(victim))
    resumed.act(witness, { kind: 'report' })
    expect(resumed.snapshotFor(killer).call).toMatchObject({ body: victim })
  })
})
