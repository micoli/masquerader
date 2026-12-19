import { describe, expect, it } from 'vitest'
import type { TaskKind } from '../core/types'
import { budgetOf, canReach, pickBudget } from './taskDifficulty'
import { TASK_KINDS } from './taskKinds'

describe('task difficulty', () => {
  it('rates every kind of task', () => {
    const kinds: TaskKind[] = [
      'wires',
      'swipe',
      'keypad',
      'targets',
      'transfer',
      'delivery',
      'mice',
      'cups',
      'piano',
      'champagne',
      'masks',
      'candelabra',
      'oscilloscope',
      'books',
      'laser',
      'rings',
      'morse',
      'vials',
      'codex',
      'robot',
      'levers',
    ]
    expect(Object.keys(TASK_KINDS).sort()).toEqual([...kinds].sort())
  })

  it('doubles the task count into points', () => {
    expect(budgetOf(4)).toBe(8)
  })

  it('picks values adding up exactly to the budget', () => {
    const values = [3, 3, 3, 2, 2, 1, 1, 3]
    for (let i = 0; i < 50; i++) {
      const picked = pickBudget(values, 8, Math.random)
      expect(picked.reduce((sum, index) => sum + values[index]!, 0)).toBe(8)
      expect(new Set(picked).size).toBe(picked.length)
    }
  })

  it('falls back to the closest lower sum', () => {
    const picked = pickBudget([3, 3], 5, Math.random)
    expect(picked.reduce((sum, index) => sum + [3, 3][index]!, 0)).toBe(3)
  })

  it('tells whether a budget can be reached', () => {
    expect(canReach([3, 3], 6)).toBe(true)
    expect(canReach([3, 3], 5)).toBe(false)
  })
})

describe('task universes', () => {
  it('offers every universe at least one task of each difficulty', () => {
    const universes = ['historical', 'science-fiction', 'horror'] as const
    universes.forEach((universe) => {
      const difficulties = new Set(
        Object.values(TASK_KINDS)
          .filter((rules) => rules.universes.includes(universe))
          .map((rules) => rules.difficulty),
      )
      expect([...difficulties].sort()).toEqual([1, 2, 3])
    })
  })
})
