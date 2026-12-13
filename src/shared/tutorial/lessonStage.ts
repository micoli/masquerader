import type { Action, Point, Snapshot } from '../core/types'
import type { Inspected } from '../core/world'

// What a lesson needs of the round: the player's view, the truth behind it and orders for the bots.
export interface LessonStage {
  view: () => Snapshot
  inspect: () => Inspected[]
  act: (id: string, action: Action) => void
  place: (id: string, point: Point) => void
}
