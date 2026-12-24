import { describe, expect, it, vi } from 'vitest'
import type { Player } from '../core/player'
import type { Phase } from '../core/types'
import type { Corpse } from '../roles/powers'
import { type Graveyard, heartbreak, slay } from './death'
import type { RoundRecord } from './roundRecord'

const player = (id: string, changes: Partial<Player> = {}): Player =>
  ({ id, x: 1, y: 2, alive: true, lover: null, announced: false, ...changes }) as Player

const yardOf = (players: Player[], phase: Phase = 'playing') => {
  const bodies: Corpse[] = []
  const record = { kill: vi.fn(), heartbreak: vi.fn() }
  const dropFakeOf = vi.fn()
  const yard: Graveyard<Player> = {
    phase,
    players: new Map(players.map((p) => [p.id, p])),
    record: record as unknown as RoundRecord,
    fallen: ({ id, x, y }) => {
      dropFakeOf(id)
      bodies.push({ id, x, y })
    },
  }
  return { yard, bodies, record, dropFakeOf }
}

describe('slay', () => {
  it('leaves a body where the victim stood and writes the murder down', () => {
    const victim = player('bob')
    const { yard, bodies, record, dropFakeOf } = yardOf([victim])
    slay(yard, 'ann', victim)
    expect(victim.alive).toBe(false)
    expect(bodies).toEqual([{ id: 'bob', x: 1, y: 2 }])
    expect(record.kill).toHaveBeenCalledWith('ann', 'bob')
    expect(dropFakeOf).toHaveBeenCalledWith('bob')
  })

  it('takes the lover along, body included', () => {
    const bob = player('bob', { lover: 'cat' })
    const cat = player('cat', { lover: 'bob' })
    const { yard, bodies, record } = yardOf([bob, cat])
    slay(yard, 'ann', bob)
    expect(cat.alive).toBe(false)
    expect(bodies.map((body) => body.id)).toEqual(['bob', 'cat'])
    expect(record.heartbreak).toHaveBeenCalledWith('cat')
  })
})

describe('heartbreak', () => {
  it('leaves no body when the death came from a vote', () => {
    const bob = player('bob', { lover: 'cat', alive: false })
    const cat = player('cat', { lover: 'bob' })
    const { yard, bodies } = yardOf([bob, cat], 'meeting')
    heartbreak(yard, bob)
    expect(cat.alive).toBe(false)
    expect(cat.announced).toBe(true)
    expect(bodies).toEqual([])
  })

  it('does nothing for a lover who is already dead', () => {
    const bob = player('bob', { lover: 'cat', alive: false })
    const cat = player('cat', { lover: 'bob', alive: false })
    const { yard, record } = yardOf([bob, cat])
    heartbreak(yard, bob)
    expect(record.heartbreak).not.toHaveBeenCalled()
  })
})
