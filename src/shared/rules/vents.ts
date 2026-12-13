import type { Vent } from '../building/building'
import { VENT_RANGE } from '../core/config'
import type { Point } from '../core/types'

export type { Vent }

export const ventNear = (vents: Vent[], position: Point): Vent | undefined =>
  vents.find((vent) => Math.hypot(vent.x - position.x, vent.y - position.y) <= VENT_RANGE)

export const linkedTo = (vents: Vent[], vent: Vent): Vent[] => vents.filter((other) => other.passage === vent.passage && other !== vent)
