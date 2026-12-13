import type { World } from '../core/world'
import type { LessonStage } from './lessonStage'
import { TUTORIAL_SELF } from './setup'

export const worldStage = (world: World): LessonStage => ({
  view: () => world.snapshotFor(TUTORIAL_SELF),
  inspect: () => world.inspect(),
  act: (id, action) => world.act(id, action),
  place: (id, point) => world.place(id, point),
})
