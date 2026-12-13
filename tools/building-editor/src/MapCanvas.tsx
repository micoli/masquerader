import { type MouseEvent, useEffect, useRef } from 'react'
import type { Building } from '../../../src/shared/building/building'
import type { BuildingJson, PlaceJson } from '../../../src/shared/building/buildingSchema'
import { CELL, draw } from './draw'
import type { Handle, Selection } from './edits'
import type { Cell, Outcome, Tool, ToolOptions } from './tools'
import { usePointerTools } from './usePointerTools'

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

const cursorOf = (tool: Tool, grabbing: Handle | null, resizing: Handle | undefined): string => {
  const handle = resizing ?? grabbing
  if (handle) {
    if ((handle.west || handle.east) && (handle.north || handle.south)) return handle.west === handle.north ? 'nwse-resize' : 'nesw-resize'
    return handle.west || handle.east ? 'ew-resize' : 'ns-resize'
  }
  if (tool === 'select') return 'default'
  return tool === 'erase' ? 'not-allowed' : 'crosshair'
}

export const MapCanvas = (props: Props) => {
  const { json, built, selection, pending } = props
  const canvas = useRef<HTMLCanvasElement>(null)
  const { hover, drag, grabbing, down, move, up, leave } = usePointerTools(props)

  useEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    if (ctx) draw(ctx, { json, built, selection, tool: props.options.tool, hover, drag })
  }, [json, built, selection, props.options.tool, hover, drag, pending])

  return (
    <canvas
      ref={canvas}
      style={{ cursor: cursorOf(props.options.tool, grabbing, drag?.resize) }}
      width={json.width * CELL}
      height={json.height * CELL}
      onMouseDown={(event) => down(cellOf(event))}
      onMouseMove={(event) => move(cellOf(event))}
      onMouseUp={(event) => up(cellOf(event))}
      onMouseLeave={leave}
    />
  )
}
