import type { Building } from '../../../src/shared/building/building'
import type { BuildingJson } from '../../../src/shared/building/buildingSchema'
import { SABOTAGE_KINDS, type Selection } from './edits'

const near = (a: { x: number; y: number }, x: number, y: number) => Math.floor(a.x) === x && Math.floor(a.y) === y

// What sits under a cell, the smallest things first.
export const pick = (b: BuildingJson, built: Building | null, x: number, y: number): Selection | null => {
  if (built) {
    const furnishing = b.furnishings.findLastIndex((_item, i) => {
      const prop = built.props.find((p) => p === built.furnishings[i])
      if (prop?.cells.length) return prop.cells.some((c) => c.x === x && c.y === y)
      return !!prop && near(prop, x, y)
    })
    if (furnishing >= 0) return { type: 'furnishing', index: furnishing }
    for (const [template, { stations }] of built.templates.entries()) {
      const step = stations.findIndex((s) => near(s, x, y))
      if (step >= 0) return { type: 'station', template, step }
    }
    for (const [passage, vents] of built.passages.entries()) {
      const index = vents.findIndex((v) => near(v, x, y))
      if (index >= 0) return { type: 'vent', passage, index }
    }
    for (const kind of SABOTAGE_KINDS) {
      const index = built.sabotage[kind].findIndex((s) => near(s, x, y))
      if (index >= 0) return { type: 'sabotage', kind, index }
    }
  }
  const corridor = b.corridors.findLastIndex((c) => x >= c.x && x < c.x + c.width && y >= c.y && y < c.y + c.height)
  if (corridor >= 0) return { type: 'corridor', index: corridor }
  const room = Object.entries(b.rooms).find(([, r]) => x >= r.x && x < r.x + r.width && y >= r.y && y < r.y + r.height)
  return room ? { type: 'room', name: room[0] } : null
}
