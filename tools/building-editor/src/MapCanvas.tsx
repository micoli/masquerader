import { useEffect, useRef, type MouseEvent } from 'react'
import type { Building } from '../../../src/shared/building/building'
import type { BuildingJson, PlaceJson } from '../../../src/shared/building/buildingSchema'
import { CELL, draw } from './draw'
import type { Selection } from './edits'
import type { Cell, Outcome, ToolOptions } from './tools'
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

export const MapCanvas = (props: Props) => {
  const { json, built, selection, pending } = props
  const canvas = useRef<HTMLCanvasElement>(null)
  const { hover, drag, down, move, up, leave } = usePointerTools(props)

  useEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    if (ctx) draw(ctx, { json, built, selection, tool: props.options.tool, hover, drag })
  }, [json, built, selection, props.options.tool, hover, drag, pending])

  return (
    <canvas
      ref={canvas}
      width={json.width * CELL}
      height={json.height * CELL}
      onMouseDown={(event) => down(cellOf(event))}
      onMouseMove={(event) => move(cellOf(event))}
      onMouseUp={(event) => up(cellOf(event))}
      onMouseLeave={leave}
    />
  )
}
