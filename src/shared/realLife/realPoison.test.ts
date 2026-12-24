import { describe, expect, it } from 'vitest'
import { noChances } from '../roles/roles'
import { stationText } from './codes'
import {
  badgeOf,
  EMERGENCY,
  fateOf,
  gatherAndTalk,
  holdMeeting,
  idsOf,
  playing,
  reload,
  run,
  scan,
  scatterAgain,
} from './realWorld.fixture'

const poisoning = (settings = {}) => {
  const world = playing(6, { roles: { ...noChances(), poisoner: 100 }, ...settings })
  run(world, 16)
  const [poisoner] = idsOf(world, 'impostor')
  const [victim, witness, other] = idsOf(world, 'crewmate')
  return { world, poisoner: poisoner!, victim: victim!, witness: witness!, other: other! }
}

describe('poison by scanning a badge', () => {
  it('kills after the delay, and only then rings', () => {
    const { world, poisoner, victim } = poisoning()
    expect(scan(world, poisoner, badgeOf(victim))).toEqual({ kind: 'poisoned' })
    expect(world.snapshotFor(victim).own).toMatchObject({ fate: 'alive', rings: false, poison: 20 })
    run(world, 19)
    expect(fateOf(world, victim)).toBe('alive')
    run(world, 1.2)
    expect(world.snapshotFor(victim).own).toMatchObject({ fate: 'fallen', rings: true, poison: null })
  })

  it('obeys the rules of a kill, and tells nobody else', () => {
    const { world, poisoner, victim, witness, other } = poisoning({ killCooldown: 10 })
    const { own: _own, ...before } = world.snapshotFor(witness)
    scan(world, poisoner, badgeOf(victim))
    const { own: _after, ...after } = world.snapshotFor(witness)
    expect(after).toEqual(before)
    expect(world.snapshotFor(poisoner).own).toMatchObject({ killCooldown: 10, poison: null })
    expect(scan(world, poisoner, badgeOf(other))).toEqual({ kind: 'nothing' })
    run(world, 10)
    expect(fateOf(world, victim)).toBe('alive')
    expect(scan(world, poisoner, badgeOf(victim))).toEqual({ kind: 'nothing' })
  })

  it('waits during a meeting and the scatter, while the victim still votes', () => {
    const { world, poisoner, victim } = poisoning()
    scan(world, poisoner, badgeOf(victim))
    scan(world, victim, stationText(EMERGENCY))
    const left = world.snapshotFor(victim).own!.poison!
    gatherAndTalk(world)
    world.act(victim, { kind: 'vote', target: null })
    expect(world.snapshotFor(victim).meeting?.voted).toEqual([victim])
    holdMeeting(world)
    run(world, 20)
    expect(world.snapshotFor(victim)).toMatchObject({ phase: 'scatter', own: { poison: left } })
    run(world, world.settings.scatterSeconds - 20)
    expect(fateOf(world, victim)).toBe('alive')
    run(world, left)
    expect(fateOf(world, victim)).toBe('fallen')
  })

  it('does not kill twice a victim ejected before', () => {
    const { world, poisoner, victim } = poisoning()
    scan(world, poisoner, badgeOf(victim))
    scan(world, victim, stationText(EMERGENCY))
    holdMeeting(world, victim)
    scatterAgain(world)
    run(world, 25)
    expect(world.snapshotFor(victim).own).toMatchObject({ fate: 'ghost', rings: false })
  })

  it('resumes the countdown where it stood', () => {
    const { world, poisoner, victim } = poisoning()
    scan(world, poisoner, badgeOf(victim))
    run(world, 10)
    const resumed = reload(world)
    expect(resumed.snapshotFor(victim)).toEqual(world.snapshotFor(victim))
    run(resumed, 11)
    expect(fateOf(resumed, victim)).toBe('fallen')
  })
})
