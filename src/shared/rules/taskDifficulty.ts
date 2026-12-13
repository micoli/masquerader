import type { TaskKind } from '../core/types'
import { difficultyOf } from './taskKinds'

export const POINTS_PER_TASK_COUNT = 2

export const budgetOf = (taskCount: number): number => taskCount * POINTS_PER_TASK_COUNT

export const worth = (template: { kind: TaskKind; stations: unknown[] }): number => difficultyOf(template.kind) * template.stations.length

const reachability = (values: number[], budget: number): boolean[][] => {
  const from: boolean[][] = Array.from({ length: values.length + 1 }, () => Array<boolean>(budget + 1).fill(false))
  from[values.length]![0] = true
  for (let i = values.length - 1; i >= 0; i--) {
    for (let sum = 0; sum <= budget; sum++) {
      from[i]![sum] = from[i + 1]![sum]! || (sum >= values[i]! && from[i + 1]![sum - values[i]!]!)
    }
  }
  return from
}

export const canReach = (values: number[], budget: number): boolean => reachability(values, budget)[0]![budget]!

// Indexes of values adding up to the budget, in a random but always exact way; the closest lower sum when none does.
export const pickBudget = (values: number[], budget: number, random: () => number): number[] => {
  const order = values.map((value, index) => ({ value, index, key: random() })).sort((a, b) => a.key - b.key)
  const sorted = order.map(({ value }) => value)
  const from = reachability(sorted, budget)
  let remaining = budget
  while (remaining > 0 && !from[0]![remaining]) remaining--
  const picked: number[] = []
  order.forEach(({ value, index }, position) => {
    if (value > remaining || !from[position + 1]![remaining - value]) return
    picked.push(index)
    remaining -= value
  })
  return picked
}
