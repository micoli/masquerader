import { useEffect, useRef, useState, type MouseEvent } from 'react'
import type { Building } from '../../../src/shared/building'
import type { BuildingJson, PlaceJson } from '../../../src/shared/buildingSchema'
import { CELL, draw } from './draw'
import { updateFurnishing, type Selection } from './edits'
import { pick } from './hit'
import { click, drawRect, erase, type Cell, type Outcome, type ToolOptions } from './tools'

interface Props {
  json: BuildingJson
  built: Building | null
  options: ToolOptions
  selection: Selection | null
  pending: PlaceJson | null
  onOutcome: (outcome: Outcome) => void
  onSelect: (selection: Selection | null) => void
}

const cellOf = (event: MouseEvent<HTMLCanvasElement>): Cell => {
  const box = event.currentTarget.getBoundingClientRect()
  return { x: Math.floor((event.clientX - box.left) / CELL), y: Math.floor((event.clientY - box.top) / CELL) }
}

export const MapCanvas = ({ json, built, options, selection, pending, onOutcome, onSelect }: Props) => {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [hover, setHover] = useState<Cell | null>(null)
  const [drag, setDrag] = useState<{ from: Cell; to: Cell } | null>(null)

  useEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    if (ctx) draw(ctx, { json, built, selection, hover, drag })
  }, [json, built, selection, hover, drag, pending])

  const down = (event: MouseEvent<HTMLCanvasElement>) => {
    const cell = cellOf(event)
    if (options.tool === 'room' || options.tool === 'corridor') return setDrag({ from: cell, to: cell })
    if (options.tool === 'select') {
      const hit = pick(json, built, cell.x, cell.y)
      onSelect(hit)
      if (hit?.type === 'furnishing') setDrag({ from: cell, to: cell })
      return
    }
    if (options.tool === 'erase') return onOutcome(erase(json, pick(json, built, cell.x, cell.y)))
    onOutcome(click(json, options, cell, pending))
  }

  const move = (event: MouseEvent<HTMLCanvasElement>) => {
    const cell = cellOf(event)
    setHover(cell)
    if (drag) setDrag({ ...drag, to: cell })
  }

  const up = () => {
    if (!drag) return
    const finished = drag
    setDrag(null)
    if (options.tool === 'room' || options.tool === 'corridor') {
      return onOutcome(drawRect(json, options.tool, finished.from, finished.to))
    }
    if (selection?.type !== 'furnishing') return
    const item = json.furnishings[selection.index]
    const dx = finished.to.x - finished.from.x
    const dy = finished.to.y - finished.from.y
    if (!item || (!dx && !dy)) return
    onOutcome({ json: updateFurnishing(json, selection.index, { x: item.x + dx, y: item.y + dy }) })
  }

  return (
    <canvas
      ref={canvas}
      width={json.width * CELL}
      height={json.height * CELL}
      onMouseDown={down}
      onMouseMove={move}
      onMouseUp={up}
      onMouseLeave={() => {
        setHover(null)
        setDrag(null)
      }}
    />
  )
}
