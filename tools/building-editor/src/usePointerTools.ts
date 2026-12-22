import { useState } from 'react'
import type { Building } from '../../../src/shared/building/building'
import type { BuildingJson, PlaceJson, ShapeJson } from '../../../src/shared/building/buildingSchema'
import type { Rect } from '../../../src/shared/building/furnish'
import { isPolygonJson } from '../../../src/shared/building/geometry'
import { type DoorEnd, draggedDoorEnd, dropped, endNear, endsOf } from './doorEdits'
import {
  edgeAt,
  type Handle,
  handleAt,
  pointsOfShape,
  rectAt,
  resized,
  type Selection,
  type Spot,
  shapeAt,
  spanned,
  vertexAt,
  withInsertedVertex,
  withoutVertex,
  withShape,
  withVertex,
} from './edits'
import { movedVertex, reshaped, resizedRect } from './follow'
import { ghostOf } from './ghost'
import { pick } from './hit'
import { cellsNear, magnetic, magneticCorner, magneticLine } from './magnet'
import { anchorOf, type Cell, click, drawRect, erase, type Outcome, type ToolOptions } from './tools'

const PROPS = ['furniture', 'station', 'vent', 'sabotage', 'screen', 'camera']

// Where the pointer is: its cell, and the exact point of the map.
export interface At {
  cell: Cell
  point: Spot
  shift?: boolean
}

export interface Drag {
  from: Cell
  to: Cell
  point: Spot
  snap: Spot
  origin: Spot
  start: Spot
  resize?: Handle
  vertex?: { index: number; base: ShapeJson; inserted?: { edge: number; original: ShapeJson } }
  doorEnd?: DoorEnd
  preview: Rect | null
  outline?: Spot[]
}

interface Context {
  json: BuildingJson
  built: Building | null
  options: ToolOptions
  selection: Selection | null
  pending: PlaceJson | null
  reach?: number
  onVertex?: (index: number | null) => void
  onDoorEnd?: (end: DoorEnd | null) => void
  onHandle?: (handle: Handle | null) => void
  onOutcome: (outcome: Outcome) => void
  onSelect: (selection: Selection | null) => void
}

interface Start {
  resize?: Handle
  doorEnd?: DoorEnd
  vertex?: { index: number; base: ShapeJson; inserted?: { edge: number; original: ShapeJson } }
}

const outlineOf = (vertex: NonNullable<Drag['vertex']>, point: Spot): Spot[] =>
  (withVertex(vertex.base, vertex.index, point) as { points: [number, number][] }).points.map(([x, y]) => ({ x, y }))

const previewOf = (options: ToolOptions, origin: Spot, to: Spot): Rect | null =>
  options.tool === 'room' || options.tool === 'corridor' ? spanned(origin, to) : null

// What the active tool does with a pointer, whatever draws the map.
export const usePointerTools = ({
  json,
  built,
  options,
  selection,
  pending,
  reach = 0.4,
  onVertex,
  onDoorEnd,
  onHandle,
  onOutcome,
  onSelect,
}: Context) => {
  const ignoredBy = (grab: Pick<Drag, 'vertex' | 'doorEnd'>): Spot | undefined => {
    if (grab.vertex) {
      const [x, y] = pointsOfShape(grab.vertex.base)[grab.vertex.index]!
      return { x, y }
    }
    if (!grab.doorEnd || selection?.type !== 'door') return undefined
    const end = endsOf(json, selection.index)?.[grab.doorEnd]
    return end && { x: end[0], y: end[1] }
  }
  // Where the grabbed sides of the selected rectangle go: onto an existing coordinate within reach, else the nearest half cell.
  const resizedAt = (handle: Handle, point: Spot): Rect | null => {
    const rect = rectAt(json, selection)
    if (!rect) return null
    const corner =
      (handle.west || handle.east) && (handle.north || handle.south) ? magneticCorner(json, point, reach, options.halfOnly) : undefined
    if (corner) return resized(rect, handle, corner)
    const target = {
      x: handle.west || handle.east ? magneticLine(json, point.x, 'x', reach, [rect.x, rect.x + rect.width], options.halfOnly) : point.x,
      y: handle.north || handle.south ? magneticLine(json, point.y, 'y', reach, [rect.y, rect.y + rect.height], options.halfOnly) : point.y,
    }
    return resized(rect, handle, target)
  }

  const snapped = (point: Spot, grab: Pick<Drag, 'vertex' | 'doorEnd'> = {}) =>
    magnetic(json, point, reach, ignoredBy(grab), options.halfOnly)
  const [hover, setHover] = useState<Cell | null>(null)
  const [pointed, setPointed] = useState<Spot | null>(null)
  const [drag, setDrag] = useState<Drag | null>(null)

  const doorOutline = (end: DoorEnd, point: Spot): Spot[] | undefined => {
    if (selection?.type !== 'door') return undefined
    const ends = endsOf(draggedDoorEnd(json, selection.index, end, point, options.weld), selection.index)
    return ends && [ends.low, ends.high].map(([x, y]) => ({ x, y }))
  }

  const moved = (from: Spot, point: Spot): BuildingJson => {
    if (!selection || Math.hypot(point.x - from.x, point.y - from.y) < reach * 0.3) return json
    const grabbedAt = anchorOf(from)
    const offsets = cellsNear(anchorOf(point), point, reach).map((near) => ({ x: near.x - grabbedAt.x, y: near.y - grabbedAt.y }))
    return dropped(json, selection, { x: point.x - from.x, y: point.y - from.y }, offsets, reach, options.weld)
  }

  const ghost = ({ start: from, resize, vertex, doorEnd }: Drag, point: Spot): Spot[] | undefined => {
    if (options.tool !== 'select' || !selection || resize || vertex || doorEnd) return undefined
    const next = moved(from, point)
    return next === json ? undefined : ghostOf(next, selection)
  }

  const start = ({ cell, point }: At, { resize, vertex, doorEnd }: Start = {}) =>
    setDrag({
      from: cell,
      to: cell,
      point,
      snap: snapped(point, { vertex, doorEnd }),
      origin: snapped(point),
      start: point,
      resize,
      vertex,
      doorEnd,
      preview: previewOf(options, snapped(point), snapped(point)) ?? (resize ? resizedAt(resize, point) : null),
      outline: (vertex && outlineOf(vertex, snapped(point, { vertex }))) || (doorEnd && doorOutline(doorEnd, snapped(point, { doorEnd }))),
    })

  const editShape = (at: At): boolean => {
    const shape = shapeAt(json, selection)
    if (!shape || !selection || !isPolygonJson(shape)) return false
    const index = vertexAt(shape, at.point)
    if (index >= 0 && at.shift) {
      onOutcome({ json: reshaped(json, selection, withoutVertex(shape, index), { kind: 'removed', index }) })
      onVertex?.(null)
      return true
    }
    if (index >= 0) {
      start(at, { vertex: { index, base: shape } })
      return true
    }
    const edge = edgeAt(shape, at.point)
    if (edge < 0) return false
    start(at, { vertex: { index: edge + 1, base: withInsertedVertex(shape, edge, at.point), inserted: { edge, original: shape } } })
    return true
  }

  const down = (at: At) => {
    const { cell } = at
    if (options.tool === 'room' || options.tool === 'corridor') return start(at)
    if (options.tool === 'select') {
      const end = selection?.type === 'door' ? endNear(json, selection.index, at.point) : null
      if (end) return start(at, { doorEnd: end })
      if (editShape(at)) return
      const rect = rectAt(json, selection)
      const handle = rect && handleAt(rect, cell)
      if (handle) return start(at, { resize: handle })
      const hit = pick(json, built, cell.x, cell.y, at.point)
      onSelect(hit)
      if (hit && hit.type !== 'room' && hit.type !== 'corridor') start(at)
      return
    }
    if (options.tool === 'erase') return onOutcome(erase(json, pick(json, built, cell.x, cell.y, at.point)))
    const placedAt = PROPS.includes(options.tool) ? anchorOf(at.point) : cell
    onOutcome(click(json, options, placedAt, pending, at.point, reach))
  }

  const move = ({ cell, point }: At) => {
    setHover(cell)
    setPointed(point)
    if (!drag) return
    const next = { from: drag.from, to: cell }
    setDrag({
      ...drag,
      ...next,
      point,
      snap: snapped(point, drag),
      preview: previewOf(options, drag.origin, snapped(point)) ?? (drag.resize ? resizedAt(drag.resize, point) : null),
      outline:
        (drag.vertex && outlineOf(drag.vertex, snapped(point, drag))) ||
        (drag.doorEnd && doorOutline(drag.doorEnd, snapped(point, drag))) ||
        ghost(drag, point),
    })
  }

  const up = ({ point }: At) => {
    if (!drag) return
    setDrag(null)
    if (options.tool === 'room' || options.tool === 'corridor')
      return onOutcome(drawRect(json, options.tool, spanned(drag.origin, snapped(point))))
    if (!selection) return
    if (drag.vertex) {
      const { base, index, inserted } = drag.vertex
      if (!inserted && Math.hypot(point.x - drag.start.x, point.y - drag.start.y) < reach * 0.3) return onVertex?.(index)
      onVertex?.(index)
      const next = withVertex(base, index, snapped(point, drag))
      return onOutcome({
        json: inserted
          ? reshaped(withShape(json, selection, inserted.original), selection, next, { kind: 'inserted', edge: inserted.edge })
          : movedVertex(json, selection, index, snapped(point, drag), options.weld),
      })
    }
    if (drag.doorEnd && selection.type === 'door') {
      onDoorEnd?.(drag.doorEnd)
      if (Math.hypot(point.x - drag.start.x, point.y - drag.start.y) < reach * 0.3) return
      return onOutcome({ json: draggedDoorEnd(json, selection.index, drag.doorEnd, snapped(point, drag), options.weld) })
    }
    if (drag.resize) {
      onHandle?.(drag.resize)
      if (Math.hypot(point.x - drag.start.x, point.y - drag.start.y) < reach * 0.3) return
      const rect = resizedAt(drag.resize, point)
      if (!rect) return
      return onOutcome({ json: resizedRect(json, selection, rect, options.weld) })
    }
    const next = moved(drag.start, point)
    if (next !== json) onOutcome({ json: next })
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

  const placing = ['furniture', 'station', 'vent', 'sabotage', 'screen', 'camera', 'spawn', 'erase'].includes(options.tool)
  const movingItem = options.tool === 'select' && !!drag && !drag.resize && !drag.vertex && !drag.doorEnd
  const anchored = PROPS.includes(options.tool) || movingItem
  const cursor = !(placing || movingItem) ? null : anchored && pointed && hover ? anchorOf(pointed) : hover

  const target =
    (options.tool === 'select' || options.tool === 'erase') && hover && !drag
      ? pick(json, built, hover.x, hover.y, pointed ?? undefined)
      : null

  return { hover: cursor, target, drag, grabbing, down, move, up, leave }
}
