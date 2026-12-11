import { building } from '../building/building'
import type { Place } from '../building/places'
import type { TaskKind, TaskView } from '../core/types'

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
export const assignTasks = (count: number, random: () => number, visualTasks = true): Task[] =>
  templates().map((template, index) => ({ template, index, order: random() }))
    .filter(({ template }) => visualTasks || template.kind !== 'candelabra')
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
