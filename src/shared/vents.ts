import { VENT_RANGE } from './config'
import { place, type Place } from './places'
import type { Point } from './types'

// Each passage links its own set of vents.
const PASSAGES: Place[][] = [
  [place('library', true, true), place('kitchen', true), place('boilerRoom', true)],
  [place('conservatory', true, true), place('study', true, true), place('chapel', true)],
  [place('gallery'), place('diningRoom', false, true)],
]

export interface Vent extends Place {
  id: number
  passage: number
}

export const VENTS: Vent[] = PASSAGES.flatMap((vents, passage) => vents.map((vent) => ({ ...vent, passage }))).map(
  (vent, id) => ({ ...vent, id }),
)

export const ventNear = (position: Point): Vent | undefined =>
  VENTS.find((vent) => Math.hypot(vent.x - position.x, vent.y - position.y) <= VENT_RANGE)

export const linkedTo = (vent: Vent): Vent[] =>
  VENTS.filter((other) => other.passage === vent.passage && other !== vent)
