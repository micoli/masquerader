import type { BuildingJson } from '../../../src/shared/building/buildingSchema'
import type { Area } from '../../../src/shared/building/furnish'
import { areaOf } from '../../../src/shared/building/geometry'
import { mapPlaces, shiftedItem, shiftShape } from './edits'

export interface Shift {
  x: number
  y: number
}

const shiftedBy = (b: BuildingJson, { x: dx, y: dy }: Shift): BuildingJson => {
  const places = mapPlaces(b, (place) => ({
    ...place,
    x: place.x + dx,
    y: place.y + dy,
  }))
  return {
    ...b,
    rooms: Object.fromEntries(Object.entries(b.rooms).map(([name, shape]) => [name, shiftShape(shape, dx, dy)])),
    corridors: b.corridors.map((shape) => shiftShape(shape, dx, dy)),
    doors: b.doors.map((door) => ({
      ...door,
      from: [door.from[0] + dx, door.from[1] + dy],
      to: [door.to[0] + dx, door.to[1] + dy],
    })),
    furnishings: b.furnishings.map((item) => shiftedItem(item, dx, dy)),
    templates: places.templates,
    passages: places.passages,
    sabotage: places.sabotage,
  }
}

// Free space kept between the outline of a room and the border of the map, so that no border cell is a floor cell.
const MARGIN = 0.5

// Cells needed to reach `n` and keep the margin; a polygon owns its border, so a cell centre lying on it is still floor.
const beyond = (area: Area, n: number) => (area.points ? Math.floor(n + MARGIN) + 1 : Math.ceil(n + MARGIN))

// The building moved by whole cells so that nothing lies nearer than a margin to the border, and grown to hold every room and corridor.
// `shift` is how far everything moved.
export const framed = (b: BuildingJson): { json: BuildingJson; shift: Shift } => {
  const areas = [...Object.values(b.rooms), ...b.corridors].map(areaOf)
  const shift = {
    x: Math.max(0, Math.max(...areas.map((a) => beyond(a, -a.x)))),
    y: Math.max(0, Math.max(...areas.map((a) => beyond(a, -a.y)))),
  }
  const width = Math.max(b.width + shift.x, Math.max(...areas.map((a) => beyond(a, a.x + a.width + shift.x))))
  const height = Math.max(b.height + shift.y, Math.max(...areas.map((a) => beyond(a, a.y + a.height + shift.y))))
  if (!shift.x && !shift.y && width === b.width && height === b.height) return { json: b, shift }
  return { json: { ...shiftedBy(b, shift), width, height }, shift }
}
