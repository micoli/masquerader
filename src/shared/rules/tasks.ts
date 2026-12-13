import { building } from '../building/building'
import type { Place } from '../building/places'
import type { TaskKind, TaskView } from '../core/types'
import { DIFFICULTY, pickBudget, worth } from './taskDifficulty'

export interface Task {
  id: string
  kind: TaskKind
  stations: Place[]
  step: number
}

export const templates = () => building().templates

const VISUAL_KINDS: TaskKind[] = ['candelabra', 'piano', 'champagne']

export const isVisual = (kind: TaskKind): boolean => VISUAL_KINDS.includes(kind)

// In the lobby every station can be tried, one entry per station, but nothing counts.
const practices = new Map<string, Task[]>()

export const practice = (): Task[] => {
  const { id, templates } = building()
  const cached = practices.get(id)
  if (cached) return cached
  const entries = templates.flatMap(({ kind, stations }, index) =>
    stations.map((_, step) => ({ id: `practice-${index}-${step}`, kind, stations, step })),
  )
  practices.set(id, entries)
  return entries
}

// The candelabra only exists to be seen, so it goes away with the visual tasks.
// Every player gets tasks worth the same total of points, whatever the tasks drawn.
export const assignTasks = (budget: number, random: () => number, visualTasks = true): Task[] => {
  const candidates = templates()
    .map((template, index) => ({ template, index }))
    .filter(({ template }) => visualTasks || template.kind !== 'candelabra')
  return pickBudget(
    candidates.map(({ template }) => worth(template)),
    budget,
    random,
  ).map((position) => {
    const { template, index } = candidates[position]!
    return { id: `task-${index}`, ...template, step: 0 }
  })
}

export const pointsOf = (task: Task): number => DIFFICULTY[task.kind]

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
