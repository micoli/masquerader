import type { BuildingJson } from '../../../src/shared/building/buildingSchema'
import { hungOn } from '../../../src/shared/building/hangings'
import { endsOf } from './doorEdits'
import type { Selection, Spot } from './edits'

const HANGING_WIDTH = 1
const HANGING_DEPTH = 0.25

// The outline of where a dragged door or hanging would land; nothing for the other items.
export const ghostOf = (next: BuildingJson, selection: Selection): Spot[] | undefined => {
  if (selection.type === 'door') {
    const ends = endsOf(next, selection.index)
    return ends && [ends.low, ends.high].map(([x, y]) => ({ x, y }))
  }
  if (selection.type !== 'furnishing') return undefined
  const item = next.furnishings[selection.index]
  if (item?.kind !== 'hanging') return undefined
  const shape = next.rooms[item.room]
  if (!shape) return undefined
  const { x, y, facing } = hungOn(shape, { x: item.at[0], y: item.at[1] }, item.side)
  const along = { x: (-facing.y * HANGING_WIDTH) / 2, y: (facing.x * HANGING_WIDTH) / 2 }
  const out = { x: facing.x * HANGING_DEPTH, y: facing.y * HANGING_DEPTH }
  return [
    { x: x - along.x, y: y - along.y },
    { x: x + along.x, y: y + along.y },
    { x: x + along.x + out.x, y: y + along.y + out.y },
    { x: x - along.x + out.x, y: y - along.y + out.y },
  ]
}
