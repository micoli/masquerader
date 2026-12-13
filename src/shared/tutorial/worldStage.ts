import type { World } from '../core/world'
import { TUTORIAL_SELF } from './setup'
import type { Stage } from './stage'

export const worldStage = (world: World): Stage => ({
  view: () => world.snapshotFor(TUTORIAL_SELF),
  inspect: () => world.inspect(),
  act: (id, action) => world.act(id, action),
  place: (id, point) => world.place(id, point),
})
