import { describe, expect, it } from 'vitest'
import { DEFAULT_BUILDING } from '../../shared/building/building'
import { SELF } from '../stories/players'
import { snapshotOf } from '../stories/snapshot'
import { sameInterface, sameSessionState } from './sameInterface'

describe('sameInterface', () => {
  const { x, y } = DEFAULT_BUILDING.spawn
  const state = { id: SELF, x, y, angle: 0, moving: false, ghost: false, vented: false }
  const base = snapshotOf({ phase: 'playing', players: [state] })
  const self = base.players.find((player) => player.id === base.selfId)!

  it('ignores a player walking inside the same room', () => {
    const moved = { ...base, players: base.players.map((p) => (p === self ? { ...p, x: p.x + 0.05, angle: 1, moving: true } : p)) }
    expect(sameInterface(base, moved)).toBe(true)
  })

  it('ignores bodies and the scent trail', () => {
    expect(sameInterface(base, { ...base, bodies: [{ id: 'x', x: 1, y: 1 }], trail: [{ x: 1, y: 1 }] })).toBe(true)
  })

  it('notices a deep change in what the interface shows', () => {
    expect(sameInterface(base, { ...base, actions: { ...base.actions, killCooldown: base.actions.killCooldown + 1 } })).toBe(false)
    expect(sameInterface(base, { ...base, roster: base.roster.map((p, i) => (i ? p : { ...p, name: 'other' })) })).toBe(false)
  })

  it('notices that the player changed room', () => {
    const far = { ...base, players: base.players.map((p) => (p === self ? { ...p, x: 1, y: 1 } : p)) }
    expect(sameInterface(base, far)).toBe(false)
  })

  it('notices a field that appears or disappears', () => {
    const { meeting: _meeting, ...without } = base
    expect(sameInterface(base, without as never)).toBe(false)
  })
})

describe('sameSessionState', () => {
  const snapshot = snapshotOf({ phase: 'playing' })

  it('compares the error and the snapshot', () => {
    expect(sameSessionState({ snapshot, error: null }, { snapshot: { ...snapshot }, error: null })).toBe(true)
    expect(sameSessionState({ snapshot, error: null }, { snapshot, error: 'hostAway' })).toBe(false)
    expect(sameSessionState({ snapshot: null, error: null }, { snapshot, error: null })).toBe(false)
    expect(sameSessionState({ snapshot: null, error: null }, { snapshot: null, error: null })).toBe(true)
  })
})
