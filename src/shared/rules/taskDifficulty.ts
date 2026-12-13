import type { TaskKind } from '../core/types'

export type Difficulty = 1 | 2 | 3

export const DIFFICULTY: Record<TaskKind, Difficulty> = {
  swipe: 1,
  keypad: 1,
  transfer: 1,
  delivery: 1,
  books: 1,
  codex: 1,
  candelabra: 1,
  wires: 2,
  targets: 2,
  masks: 2,
  piano: 2,
  champagne: 2,
  morse: 2,
  rings: 2,
  vials: 2,
  mice: 3,
  cups: 3,
  oscilloscope: 3,
  laser: 3,
  robot: 3,
  levers: 3,
}

export const POINTS_PER_TASK_COUNT = 2

export const budgetOf = (taskCount: number): number => taskCount * POINTS_PER_TASK_COUNT

export const worth = (template: { kind: TaskKind; stations: unknown[] }): number =>
  DIFFICULTY[template.kind] * template.stations.length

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
