import { describe, expect, it } from 'vitest'
import { OPENING_KILL_COOLDOWN } from '../../shared/core/config'
import { World } from '../../shared/core/world'
import { cuesBetween, deathNoticeBetween } from './cues'

const startRound = () => {
  const world = new World()
  ;['a', 'b', 'c', 'd', 'e'].forEach((id) => world.add(id, id))
  world.forcedRoles.set('a', 'impostor')
  const lobby = world.snapshotFor('a')
  world.start()
  return { world, lobby }
}

describe('cues', () => {
  it('announces the start of a round once', () => {
    const { world, lobby } = startRound()
    const started = world.snapshotFor('a')
    expect(cuesBetween(lobby, started)).toEqual(['start'])
    expect(cuesBetween(started, world.snapshotFor('a'))).toEqual([])
  })

  it('tells the victim and the killer apart', () => {
    const { world } = startRound()
    for (let i = 0; i < (OPENING_KILL_COOLDOWN + 1) * 10; i++) world.step(0.1)
    const players = (world as unknown as { players: Map<string, { x: number; y: number }> }).players
    Object.assign(players.get('b')!, { x: players.get('a')!.x, y: players.get('a')!.y })
    const killer = world.snapshotFor('a')
    const victim = world.snapshotFor('b')
    world.act('a', { kind: 'kill' })
    expect(cuesBetween(killer, world.snapshotFor('a'))).toContain('kill')
    expect(cuesBetween(victim, world.snapshotFor('b'))).toEqual(['death'])
  })
})

describe('voting cue', () => {
  const during = (stage: 'discussion' | 'voting', result: object | null = null) => {
    const { world } = startRound()
    const snapshot = world.snapshotFor('a')
    return { ...snapshot, phase: 'meeting' as const, meeting: { stage, result } } as unknown as typeof snapshot
  }

  it('rings when the vote opens, once', () => {
    expect(cuesBetween(during('discussion'), during('voting'))).toEqual(['voting'])
    expect(cuesBetween(during('voting'), during('voting'))).toEqual([])
  })

  it('leaves the ejection cue to the result', () => {
    expect(cuesBetween(during('voting'), during('voting', { votes: {} }))).toEqual(['ejection'])
  })
})

describe('death notice', () => {
  const { world } = startRound()
  const alive = world.snapshotFor('b')
  const dead = { ...alive, alive: false }
  const meeting = { ...dead, phase: 'meeting' as const }

  it('tells the victim they were killed when it happens', () => {
    expect(deathNoticeBetween(alive, dead)).toBe('killed')
  })

  it('says nothing more while the dead player keeps playing', () => {
    expect(deathNoticeBetween(dead, dead)).toBeNull()
  })

  it('tells a dead player they are a ghost when play resumes after a meeting', () => {
    expect(deathNoticeBetween(meeting, dead)).toBe('ghost')
  })

  it('tells a dead player they are a ghost on joining a round', () => {
    expect(deathNoticeBetween(null, dead)).toBe('ghost')
  })

  it('says nothing to the living', () => {
    expect(deathNoticeBetween(meeting, alive)).toBeNull()
  })
})
