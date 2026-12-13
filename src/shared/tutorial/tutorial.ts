import type { Point } from '../core/types'
import { crewLesson } from './crewLesson'
import { impostorLesson } from './impostorLesson'
import type { Lesson, LessonId, Step, StepId } from './lesson'
import type { LessonStage } from './lessonStage'

export const lessonOf = (id: LessonId): Lesson => (id === 'crew' ? crewLesson : impostorLesson)

export interface TutorialView {
  lesson: LessonId
  step: StepId | null
  index: number
  steps: number
  goal: Point | null
  complete: boolean
}

export class Tutorial {
  private readonly steps: Step[]
  private index = 0
  private elapsed = 0
  private finished = false

  constructor(
    readonly lesson: Lesson,
    private readonly stage: LessonStage,
  ) {
    this.steps = lesson.steps()
  }

  tick(dt: number): void {
    const step = this.steps[this.index]
    if (!step) return
    const moment = this.moment()
    if (moment.view.phase === 'lobby') return
    this.elapsed += dt
    step.direct?.({ ...moment, elapsed: this.elapsed })
    if (!step.done({ ...moment, elapsed: this.elapsed }, dt)) return
    this.index++
    this.elapsed = 0
    this.finished = this.index >= this.steps.length
  }

  get complete(): boolean {
    return this.finished
  }

  view(): TutorialView {
    const step = this.steps[this.index]
    const moment = { ...this.moment(), elapsed: this.elapsed }
    return {
      lesson: this.lesson.id,
      step: step?.id ?? null,
      index: Math.min(this.index, this.steps.length),
      steps: this.steps.length,
      goal: step?.goal?.(moment) ?? null,
      complete: this.finished,
    }
  }

  private moment() {
    return { view: this.stage.view(), truth: this.stage.inspect(), stage: this.stage, elapsed: this.elapsed }
  }
}
