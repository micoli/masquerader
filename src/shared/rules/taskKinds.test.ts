import { describe, expect, it } from 'vitest'
import type { TaskKind } from '../core/types'
import { difficultyOf, isDecorative, isVisual, TASK_KINDS } from './taskKinds'

const kinds = Object.keys(TASK_KINDS) as TaskKind[]

describe('task kinds', () => {
  it('shows the crew working only on the visual kinds', () => {
    expect(kinds.filter(isVisual).sort()).toEqual(['candelabra', 'champagne', 'piano'])
  })

  it('keeps the candelabra as the only task that exists to be seen', () => {
    expect(kinds.filter(isDecorative)).toEqual(['candelabra'])
  })

  it('makes every decorative kind visual', () => {
    kinds.filter(isDecorative).forEach((kind) => expect(isVisual(kind), kind).toBe(true))
  })

  it('rates a kind from 1 to 3 points a step', () => {
    kinds.forEach((kind) => expect([1, 2, 3]).toContain(difficultyOf(kind)))
  })
})
