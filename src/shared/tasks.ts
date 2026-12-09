import { place, type Place } from './places'
import type { TaskKind, TaskView } from './types'

export interface Task {
  id: string
  kind: TaskKind
  stations: Place[]
  step: number
}

export const TEMPLATES: { kind: TaskKind; stations: Place[] }[] = [
  { kind: 'wires', stations: [place('library')] },
  { kind: 'wires', stations: [place('boilerRoom', false, true)] },
  { kind: 'swipe', stations: [place('study', true)] },
  { kind: 'keypad', stations: [place('chapel', true, true)] },
  { kind: 'keypad', stations: [place('kitchen')] },
  { kind: 'targets', stations: [place('conservatory', true)] },
  { kind: 'transfer', stations: [place('gallery', true)] },
  { kind: 'delivery', stations: [place('kitchen', false, true), place('diningRoom', true, true)] },
  { kind: 'delivery', stations: [place('boilerRoom'), place('chapel')] },
]

// In the lobby every station can be tried, one entry per station, but nothing counts.
export const PRACTICE: Task[] = TEMPLATES.flatMap(({ kind, stations }, index) =>
  stations.map((_, step) => ({ id: `practice-${index}-${step}`, kind, stations, step })),
)

export const assignTasks = (count: number, random: () => number): Task[] =>
  TEMPLATES.map((template, index) => ({ template, index, order: random() }))
    .sort((a, b) => a.order - b.order)
    .slice(0, count)
    .map(({ template, index }) => ({ id: `task-${index}`, ...template, step: 0 }))

export const stationOf = (task: Task): Place | undefined => task.stations[task.step]

export const viewOf = (task: Task): TaskView => ({
  id: task.id,
  kind: task.kind,
  step: task.step,
  steps: task.stations.length,
  station: stationOf(task) ?? null,
})

// Share of the steps done, from 0 to 1; null when there is nothing to do.
export const progressOf = (tasks: Task[]): number | null => {
  const total = tasks.reduce((sum, task) => sum + task.stations.length, 0)
  if (!total) return null
  return tasks.reduce((sum, task) => sum + task.step, 0) / total
}
