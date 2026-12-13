import { type HostGameFactory, HostSession as PeerHostSession } from '@micoli/p2p-game'
import { measureTick } from '../monitoring/gameMetrics'
import type { Dress } from '../shared/core/outfit'
import { World } from '../shared/core/world'
import type { LessonId } from '../shared/tutorial/lesson'
import { begin, prepare } from '../shared/tutorial/setup'
import { lessonOf, Tutorial, type TutorialView } from '../shared/tutorial/tutorial'
import { worldStage } from '../shared/tutorial/worldStage'
import { LocalHub } from './localHub'
import type { GameProtocol } from './protocol'
import type { Session } from './session'
import { WorldGame } from './worldGame'

// A lesson is a world of its own, read by the tutorial before every step.
class LessonGame extends WorldGame {
  readonly tutorial: Tutorial

  constructor(lesson: LessonId) {
    super(new World())
    const definition = lessonOf(lesson)
    prepare(this.world, definition)
    this.tutorial = new Tutorial(definition, worldStage(this.world))
  }

  override step: WorldGame['step'] = (seconds) => {
    begin(this.world)
    this.tutorial.tick(seconds)
    this.world.step(seconds)
  }
}

// The player hosts alone, with no code and no peer: nothing is saved and nobody can join.
export class TutorialSession extends PeerHostSession<GameProtocol, LessonGame> implements Session {
  constructor(
    readonly lesson: LessonId,
    name: string,
    dress?: Dress,
  ) {
    const factory: HostGameFactory<GameProtocol, LessonGame> = {
      create: () => new LessonGame(lesson),
      restore: () => new LessonGame(lesson),
    }
    super(new LocalHub().connect('host'), { name, token: 'tutorial', dress }, { measure: measureTick }, factory)
  }

  get progress(): TutorialView {
    return this.game.tutorial.view()
  }

  override get controls(): undefined {
    return undefined
  }
}
