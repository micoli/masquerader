import { useEffect, useRef, type MouseEvent } from 'react'
import type * as THREE from 'three'
import type { Building } from '../../../src/shared/building/building'
import type { BuildingJson, PlaceJson } from '../../../src/shared/building/buildingSchema'
import type { Selection } from './edits'
import { ManorStage } from './manorStage'
import { alphaOf } from './focus'
import { buildOverlay, disposeOverlay } from './overlay3d'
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

const REBUILD_DELAY_MS = 120

export const MapView3D = (props: Props) => {
  const { json, built, selection } = props
  const container = useRef<HTMLDivElement>(null)
  const stage = useRef<ManorStage | null>(null)
  const overlay = useRef<THREE.Group | null>(null)
  const { hover, drag, down, move, up, leave } = usePointerTools(props)

  useEffect(() => {
    const created = new ManorStage(container.current!, { editing: true })
    stage.current = created
    return () => {
      if (overlay.current) disposeOverlay(overlay.current)
      created.dispose()
    }
  }, [])

  useEffect(() => {
    if (!built) return
    const timer = setTimeout(() => stage.current?.show(built), REBUILD_DELAY_MS)
    return () => clearTimeout(timer)
  }, [built])

  useEffect(() => {
    const current = stage.current
    if (!current) return
    if (overlay.current) {
      current.scene.remove(overlay.current)
      disposeOverlay(overlay.current)
    }
    overlay.current = buildOverlay({ json, built, selection, tool: props.options.tool, hover, drag })
    current.scene.add(overlay.current)
  }, [json, built, selection, props.options.tool, hover, drag])

  useEffect(() => {
    stage.current?.setFurnitureAlpha(alphaOf(props.options.tool, 'furniture'))
  }, [props.options.tool])

  const cellOf = (event: MouseEvent): Cell | null => {
    const ground = stage.current?.groundAt(event.clientX, event.clientY)
    return ground ? { x: Math.floor(ground.x), y: Math.floor(ground.y) } : null
  }

  return (
    <div
      className="view3d"
      ref={container}
      onContextMenu={(event) => event.preventDefault()}
      onMouseDown={(event) => {
        const cell = event.button === 0 ? cellOf(event) : null
        if (cell) down(cell)
      }}
      onMouseMove={(event) => {
        const cell = cellOf(event)
        if (cell) move(cell)
      }}
      onMouseUp={(event) => {
        const cell = event.button === 0 ? cellOf(event) : null
        if (cell) up(cell)
      }}
      onMouseLeave={leave}
    />
  )
}
