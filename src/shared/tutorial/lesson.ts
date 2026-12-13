import type { Point, Snapshot } from '../core/types'
import type { Inspected } from '../core/world'
import type { LessonStage } from './lessonStage'

export type LessonId = 'crew' | 'impostor'

export const LESSONS: LessonId[] = ['crew', 'impostor']

export type StepId =
  | 'move'
  | 'task'
  | 'progress'
  | 'lights'
  | 'body'
  | 'report'
  | 'discuss'
  | 'vote'
  | 'alone'
  | 'vent'
  | 'sabotage'
  | 'kill'
  | 'cover'
  | 'meeting'

export interface Moment {
  view: Snapshot
  truth: Inspected[]
  stage: LessonStage
  // Seconds since the step began.
  elapsed: number
}

export interface Step {
  id: StepId
  // True once the player has done what the step asks.
  done: (moment: Moment, dt: number) => boolean
  // Where the player should go, if anywhere.
  goal?: (moment: Moment) => Point | null
  // Orders given to the bots while the step is on.
  direct?: (moment: Moment) => void
}

export interface Lesson {
  id: LessonId
  // The team the player is forced into.
  role: 'crewmate' | 'impostor'
  steps: () => Step[]
}

export const selfOf = ({ view, truth }: Moment) => truth.find((p) => p.id === view.selfId)

export const distanceTo = (from: Point, to: Point) => Math.hypot(from.x - to.x, from.y - to.y)
