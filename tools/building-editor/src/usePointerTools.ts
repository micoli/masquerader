import { useState } from 'react'
import type { Building } from '../../../src/shared/building/building'
import type { BuildingJson, PlaceJson } from '../../../src/shared/building/buildingSchema'
import type { Rect } from '../../../src/shared/building/furnish'
import { type Handle, handleAt, move as moveSelection, normalise, rectAt, resized, type Selection, updateRect } from './edits'
import { pick } from './hit'
import { type Cell, click, drawRect, erase, type Outcome, type ToolOptions } from './tools'

export interface Drag {
  from: Cell
  to: Cell
  resize?: Handle
  preview: Rect | null
}

interface Context {
  json: BuildingJson
  built: Building | null
  options: ToolOptions
  selection: Selection | null
  pending: PlaceJson | null
  onOutcome: (outcome: Outcome) => void
  onSelect: (selection: Selection | null) => void
}

const previewOf = (json: BuildingJson, options: ToolOptions, selection: Selection | null, drag: Omit<Drag, 'preview'>): Rect | null => {
  if (options.tool === 'room' || options.tool === 'corridor') return normalise(drag.from, drag.to)
  const rect = rectAt(json, selection)
  if (drag.resize && rect) return resized(rect, drag.resize, drag.to)
  return null
}

// What the active tool does with a pointer, whatever draws the map.
export const usePointerTools = ({ json, built, options, selection, pending, onOutcome, onSelect }: Context) => {
  const [hover, setHover] = useState<Cell | null>(null)
  const [drag, setDrag] = useState<Drag | null>(null)

  const start = (cell: Cell, resize?: Handle) =>
    setDrag({ from: cell, to: cell, resize, preview: previewOf(json, options, selection, { from: cell, to: cell, resize }) })

  const down = (cell: Cell) => {
    if (options.tool === 'room' || options.tool === 'corridor') return start(cell)
    if (options.tool === 'select') {
      const rect = rectAt(json, selection)
      const handle = rect && handleAt(rect, cell)
      if (handle) return start(cell, handle)
      const hit = pick(json, built, cell.x, cell.y)
      onSelect(hit)
      if (hit) start(cell)
      return
    }
    if (options.tool === 'erase') return onOutcome(erase(json, pick(json, built, cell.x, cell.y)))
    onOutcome(click(json, options, cell, pending))
  }

  const move = (cell: Cell) => {
    setHover(cell)
    if (!drag) return
    const next = { from: drag.from, to: cell, resize: drag.resize }
    setDrag({ ...next, preview: previewOf(json, options, selection, next) })
  }

  const up = (cell: Cell) => {
    if (!drag) return
    setDrag(null)
    if (options.tool === 'room' || options.tool === 'corridor') return onOutcome(drawRect(json, options.tool, drag.from, cell))
    if (!selection) return
    if (drag.resize) {
      const rect = rectAt(json, selection)
      if (!rect) return
      return onOutcome({ json: updateRect(json, selection, resized(rect, drag.resize, cell)) })
    }
    const dx = cell.x - drag.from.x
    const dy = cell.y - drag.from.y
    if (!dx && !dy) return
    onOutcome({ json: moveSelection(json, selection, dx, dy, cell) })
  }

  const leave = () => {
    setHover(null)
    setDrag(null)
  }

  // The edges a drag would grab under the cursor, to show a resize cursor.
  const grabbing = (() => {
    if (options.tool !== 'select' || !hover) return null
    const rect = rectAt(json, selection)
    return rect ? handleAt(rect, hover) : null
  })()

  return { hover, drag, grabbing, down, move, up, leave }
}
