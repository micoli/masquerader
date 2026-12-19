import { describe, expect, it } from 'vitest'
import type { PlayerState } from '../../shared/core/types'
import { HEARING_RANGE, STEP_INTERVAL_MS, stepsDue } from './footsteps'

const player = (id: string, x: number, extra: Partial<PlayerState> = {}) =>
  ({ id, x, y: 0, moving: true, ghost: false, vented: false, ...extra }) as PlayerState

describe('footsteps', () => {
  it('plays one step per interval for each walker', () => {
    const last = new Map<string, number>()
    const players = [player('me', 0), player('you', 2)]
    expect(stepsDue(players, 'me', last, 1000).map((step) => step.id)).toEqual(['me', 'you'])
    expect(stepsDue(players, 'me', last, 1000 + STEP_INTERVAL_MS - 1)).toEqual([])
    expect(stepsDue(players, 'me', last, 1000 + STEP_INTERVAL_MS)).toHaveLength(2)
  })

  it('gets quieter with distance and stops out of earshot', () => {
    const [near, far] = stepsDue([player('me', 0, { moving: false }), player('a', 2), player('b', 6)], 'me', new Map(), 0)
    expect(near.gain).toBeGreaterThan(far.gain)
    expect(stepsDue([player('me', 0, { moving: false }), player('c', HEARING_RANGE)], 'me', new Map(), 0)).toEqual([])
  })

  it('ignores ghosts, vented players and the still', () => {
    const players = [player('me', 0), player('g', 1, { ghost: true }), player('v', 1, { vented: true }), player('s', 1, { moving: false })]
    expect(stepsDue(players, 'me', new Map(), 0).map((step) => step.id)).toEqual(['me'])
  })
})
