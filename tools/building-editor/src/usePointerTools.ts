import { useState } from 'react'
import type { Building } from '../../../src/shared/building/building'
import type { BuildingJson, PlaceJson } from '../../../src/shared/building/buildingSchema'
import { move as moveSelection, type Selection } from './edits'
import { pick } from './hit'
import { click, drawRect, erase, type Cell, type Outcome, type ToolOptions } from './tools'

export interface Drag {
  from: Cell
  to: Cell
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

// What the active tool does with a pointer, whatever draws the map.
export const usePointerTools = ({ json, built, options, selection, pending, onOutcome, onSelect }: Context) => {
  const [hover, setHover] = useState<Cell | null>(null)
  const [drag, setDrag] = useState<Drag | null>(null)

  const down = (cell: Cell) => {
    if (options.tool === 'room' || options.tool === 'corridor') return setDrag({ from: cell, to: cell })
    if (options.tool === 'select') {
      const hit = pick(json, built, cell.x, cell.y)
      onSelect(hit)
      if (hit) setDrag({ from: cell, to: cell })
      return
    }
    if (options.tool === 'erase') return onOutcome(erase(json, pick(json, built, cell.x, cell.y)))
    onOutcome(click(json, options, cell, pending))
  }

  const move = (cell: Cell) => {
    setHover(cell)
    if (drag) setDrag({ ...drag, to: cell })
  }

  const up = (cell: Cell) => {
    if (!drag) return
    const finished = { from: drag.from, to: cell }
    setDrag(null)
    if (options.tool === 'room' || options.tool === 'corridor') {
      return onOutcome(drawRect(json, options.tool, finished.from, finished.to))
    }
    if (!selection) return
    const dx = finished.to.x - finished.from.x
    const dy = finished.to.y - finished.from.y
    if (!dx && !dy) return
    onOutcome({ json: moveSelection(json, selection, dx, dy, finished.to) })
  }

  const leave = () => {
    setHover(null)
    setDrag(null)
  }

  return { hover, drag, down, move, up, leave }
}
