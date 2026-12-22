import { checkBuilding } from '../../../src/shared/building/buildingCheck'
import type { BuildingJson } from '../../../src/shared/building/buildingSchema'
import { collides } from '../../../src/shared/space/movement'
import { dropped, spanOf } from './doorEdits'
import {
  addFurnishing,
  addSabotage,
  addTemplate,
  addVent,
  doorNear,
  placeAtSelection,
  placesOf,
  roomAt,
  type Selection,
  samePlace,
  shiftedItem,
  standingCell,
} from './edits'
import { compiled } from './geometry'
import { isDuplicate, landed, type Outcome } from './tools'

interface Offset {
  x: number
  y: number
}

const REACH = 6
const TRIES = 24

// Right and down first among the offsets at the same distance.
const OFFSETS: Offset[] = Array.from({ length: 2 * REACH + 1 }, (_, i) => REACH - i)
  .flatMap((x) => Array.from({ length: 2 * REACH + 1 }, (_, j) => ({ x, y: REACH - j })))
  .filter(({ x, y }) => x || y)
  .sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y))

const furnishingCopy = (b: BuildingJson, index: number, offset: Offset): Outcome | null => {
  const item = b.furnishings[index]
  if (!item) return null
  const added = b.furnishings.length
  const selection: Selection = { type: 'furnishing', index: added }
  const next =
    item.kind === 'hanging'
      ? dropped(addFurnishing(b, item), selection, offset, [offset], 0)
      : addFurnishing(b, shiftedItem(item, offset.x, offset.y))
  const copy = next.furnishings[added]!
  if (b.furnishings.some((other) => isDuplicate(other, copy))) return null
  const outcome = { json: next, selection }
  if (copy.kind !== 'hanging' && !landed(b, outcome, copy)) return null
  return outcome
}

const placesAdded = (b: BuildingJson, s: Selection, offset: Offset): Outcome | null => {
  const shift = <T extends Offset>(place: T): T => ({ ...place, x: place.x + offset.x, y: place.y + offset.y })
  // Checked against the building without the copy, whose own prop is solid.
  const built = compiled(b)
  const free = (places: Offset[], withDirection: boolean) => {
    return places.every((place) => {
      const stand = standingCell(place, withDirection)
      if (!roomAt(b, stand.x, stand.y) || placesOf(b).some((other) => samePlace(other, place))) return false
      return !built || !collides(built, place.x + 0.5, place.y + 0.5)
    })
  }
  if (s.type === 'station') {
    const template = b.templates[s.template]
    if (!template) return null
    const stations = template.stations.map(shift)
    const json = addTemplate(b, template.kind, stations)
    return free(stations, true) ? { json, selection: { ...s, template: b.templates.length } } : null
  }
  const place = placeAtSelection(b, s)
  if (!place) return null
  const copy = shift(place)
  if (s.type === 'vent') {
    const json = addVent(b, s.passage, copy)
    return free([copy], false) ? { json, selection: { ...s, index: b.passages[s.passage]!.length } } : null
  }
  if (s.type !== 'sabotage') return null
  const json = addSabotage(b, s.kind, copy)
  return free([copy], true) ? { json, selection: { ...s, index: b.sabotage[s.kind]!.length } } : null
}

// The copy stays on the side of the original, as close to it as it fits.
const doorCopy = (b: BuildingJson, index: number): Outcome | null => {
  const door = b.doors[index]
  const span = spanOf(b, index)
  if (!door || !span) return null
  const point = (distance: number): [number, number] => [
    Math.round((span.origin[0] + span.direction[0] * distance) * 100) / 100,
    Math.round((span.origin[1] + span.direction[1] * distance) * 100) / 100,
  ]
  const free = (start: number) =>
    start >= 0 &&
    start + span.width <= span.length + 0.01 &&
    [0.1, 0.5, 0.9].every((part) => {
      const [x, y] = point(start + span.width * part)
      return doorNear(b, { x, y }, 0.05) < 0
    })
  const start = Array.from({ length: Math.ceil(span.length * 2) }, (_, i) => span.width + i / 2)
    .flatMap((gap) => [span.start + gap, span.start - gap])
    .find(free)
  if (start === undefined) return null
  const [low, high] = [point(start), point(start + span.width)]
  const copy = { ...door, from: span.reversed ? high : low, to: span.reversed ? low : high }
  return { json: { ...b, doors: [...b.doors, copy] }, selection: { type: 'door', index: b.doors.length } }
}

const problems = (b: BuildingJson): number => {
  try {
    return checkBuilding(b).length
  } catch {
    return Number.POSITIVE_INFINITY
  }
}

const copied = (b: BuildingJson, s: Selection): Outcome | null => {
  if (s.type === 'room' || s.type === 'corridor' || s.type === 'camera') return null
  if (s.type === 'door') return doorCopy(b, s.index)
  // A spot that brings no new problem is preferred, else the closest one that fits.
  const known = problems(b)
  let closest: Outcome | null = null
  let tries = 0
  for (const offset of OFFSETS) {
    const outcome = s.type === 'furnishing' ? furnishingCopy(b, s.index, offset) : placesAdded(b, s, offset)
    if (!outcome) continue
    if (problems(outcome.json) <= known) return outcome
    closest ??= outcome
    if (++tries === TRIES) break
  }
  return closest
}

export const duplicate = (b: BuildingJson, s: Selection): Outcome =>
  copied(b, s) ?? { json: b, status: 'Not duplicated: no free spot nearby' }
