import type { Building } from '../../../src/shared/building/building'
import type { BuildingJson } from '../../../src/shared/building/buildingSchema'
import { contains } from '../../../src/shared/building/geometry'
import { corridorsOf, doorNear, roomsOf, SABOTAGE_KINDS, type Selection } from './edits'

const near = (a: { x: number; y: number }, point: { x: number; y: number }) =>
  Math.abs(a.x - point.x) <= 0.5 && Math.abs(a.y - point.y) <= 0.5

// What sits under a cell, the smallest things first.
export const pick = (
  b: BuildingJson,
  built: Building | null,
  x: number,
  y: number,
  point = { x: x + 0.5, y: y + 0.5 },
): Selection | null => {
  if (built) {
    const camera = built.cameras.find((c) => near(c, point))
    if (camera) return { type: 'camera', index: (b.cameras ?? []).findIndex(({ index }) => index === camera.index) }
    const screen = built.screens.findIndex((s) => near(s, point) || (!!s.prop && near(s.prop, point)))
    if (screen >= 0) return { type: 'screen', index: screen }
    const furnishing = b.furnishings.findLastIndex((_item, i) => {
      const prop = built.props.find((p) => p === built.furnishings[i])
      if (prop?.cells.length) return prop.cells.some((c) => point.x >= c.x && point.x < c.x + 1 && point.y >= c.y && point.y < c.y + 1)
      return !!prop && near(prop, point)
    })
    if (furnishing >= 0) return { type: 'furnishing', index: furnishing }
    for (const [template, { stations }] of built.templates.entries()) {
      const step = stations.findIndex((s) => near(s, point))
      if (step >= 0) return { type: 'station', template, step }
    }
    for (const [passage, vents] of built.passages.entries()) {
      const index = vents.findIndex((v) => near(v, point))
      if (index >= 0) return { type: 'vent', passage, index }
    }
    for (const kind of SABOTAGE_KINDS) {
      const index = built.sabotage[kind].findIndex((s) => near(s, point))
      if (index >= 0) return { type: 'sabotage', kind, index }
    }
  }
  const door = doorNear(b, { x: x + 0.5, y: y + 0.5 })
  if (door >= 0) return { type: 'door', index: door }
  const corridor = corridorsOf(b).findLastIndex((c) => contains(c, x + 0.5, y + 0.5))
  if (corridor >= 0) return { type: 'corridor', index: corridor }
  const room = Object.entries(roomsOf(b)).find(([, r]) => contains(r, x + 0.5, y + 0.5))
  return room ? { type: 'room', name: room[0] } : null
}
