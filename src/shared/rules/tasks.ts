import type { Building } from '../building/building'
import type { Place } from '../building/places'
import type { TaskKind, TaskView } from '../core/types'
import { pickBudget, worth } from './taskDifficulty'
import { difficultyOf, isDecorative } from './taskKinds'

// What a task is made of: a place in a building of the 3D game, a station code in a real house.
export interface TaskTemplate<S = Place> {
  kind: TaskKind
  stations: S[]
}

export interface Task<S = Place> extends TaskTemplate<S> {
  id: string
  step: number
}

// In the lobby every station can be tried, one entry per station, but nothing counts.
const practices = new Map<string, Task[]>()

export const practice = ({ id, templates }: Building): Task[] => {
  const cached = practices.get(id)
  if (cached) return cached
  const entries = templates.flatMap(({ kind, stations }, index) =>
    stations.map((_, step) => ({ id: `practice-${index}-${step}`, kind, stations, step })),
  )
  practices.set(id, entries)
  return entries
}

// Every player gets tasks worth the same total of points, whatever the tasks drawn.
export const assignTasks = <S>(
  { templates }: { templates: readonly TaskTemplate<S>[] },
  budget: number,
  random: () => number,
  visualTasks = true,
): Task<S>[] => {
  const candidates = templates
    .map((template, index) => ({ template, index }))
    .filter(({ template }) => visualTasks || !isDecorative(template.kind))
  return pickBudget(
    candidates.map(({ template }) => worth(template)),
    budget,
    random,
  ).map((position) => {
    const { template, index } = candidates[position]!
    return { id: `task-${index}`, ...template, step: 0 }
  })
}

export const pointsOf = ({ kind }: { kind: TaskKind }): number => difficultyOf(kind)

export const stationOf = <S>(task: Task<S>): S | undefined => task.stations[task.step]

export const viewOf = (task: Task): TaskView => ({
  id: task.id,
  kind: task.kind,
  step: task.step,
  steps: task.stations.length,
  station: stationOf(task) ?? null,
})

// Share of the steps done, from 0 to 1; null when there is nothing to do.
export const progressOf = (tasks: Task<unknown>[]): number | null => {
  const total = tasks.reduce((sum, task) => sum + task.stations.length, 0)
  if (!total) return null
  return tasks.reduce((sum, task) => sum + task.step, 0) / total
}

// What the record of a round must know of the work given to a player.
export const workOf = (tasks: Task<unknown>[]): { steps: number; points: number } => ({
  steps: tasks.reduce((sum, task) => sum + task.stations.length, 0),
  points: tasks.reduce((sum, task) => sum + task.stations.length * pointsOf(task), 0),
})
