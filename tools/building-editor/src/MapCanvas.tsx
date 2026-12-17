import { type ReactNode, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { Building } from '../../../src/shared/building/building'
import type { BuildingJson, PlaceJson } from '../../../src/shared/building/buildingSchema'
import { CellCoordinates } from './CellCoordinates'
import { ContextMenu } from './ContextMenu'
import type { DoorEnd } from './doorEdits'
import { CELL, draw } from './draw'
import { duplicate } from './duplicate'
import type { Handle, Selection } from './edits'
import { pick } from './hit'
import { type Cell, erase, type Outcome, type Tool, type ToolOptions } from './tools'
import { type At, usePointerTools } from './usePointerTools'
import { fitted, mapPoint, pannedBy, type Size, type View, zoomedAt } from './view'
import { ZoomControls } from './ZoomControls'

interface Props {
  json: BuildingJson
  built: Building | null
  moved: { x: number; y: number; id: number }
  options: ToolOptions
  selection: Selection | null
  pending: PlaceJson | null
  flash?: Cell | null
  vertex?: number | null
  onVertex?: (index: number | null) => void
  handle?: Handle | null
  onHandle?: (handle: Handle | null) => void
  doorEnd?: DoorEnd | null
  onDoorEnd?: (end: DoorEnd | null) => void
  onOutcome: (outcome: Outcome) => void
  onSelect: (selection: Selection | null) => void
  children?: ReactNode
}

const MAGNET_PIXELS = 10
const BLINK_MS = 300

const cursorOf = (tool: Tool, grabbing: Handle | null, resizing: Handle | undefined): string => {
  const handle = resizing ?? grabbing
  if (handle) {
    if ((handle.west || handle.east) && (handle.north || handle.south)) return handle.west === handle.north ? 'nwse-resize' : 'nesw-resize'
    return handle.west || handle.east ? 'ew-resize' : 'ns-resize'
  }
  if (tool === 'select') return 'default'
  return tool === 'erase' ? 'not-allowed' : 'crosshair'
}

const typing = (target: EventTarget | null) =>
  target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement

export const MapCanvas = (props: Props) => {
  const { json, built, selection, pending, children } = props
  const frame = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [size, setSize] = useState<Size>({ width: 0, height: 0 })
  const [view, setView] = useState<View>({ zoom: 1, x: 16, y: 16 })
  const [pointed, setPointed] = useState<Cell | null>(null)
  const [spaceHeld, setSpaceHeld] = useState(false)
  const [blinkOn, setBlinkOn] = useState(true)
  const panning = useRef<{ x: number; y: number; view: View } | null>(null)
  const [panned, setPanned] = useState(false)
  const fittedFor = useRef<string | null>(null)
  const [menu, setMenu] = useState<{ x: number; y: number; selection: Selection } | null>(null)
  const closeMenu = useCallback(() => setMenu(null), [])
  const map = { width: json.width * CELL, height: json.height * CELL }
  const { hover, target, drag, grabbing, down, move, up, leave } = usePointerTools({ ...props, reach: MAGNET_PIXELS / (CELL * view.zoom) })

  useLayoutEffect(() => {
    const element = frame.current
    if (!element) return
    const measure = () => setSize({ width: element.clientWidth, height: element.clientHeight })
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!size.width || fittedFor.current === json.id) return
    fittedFor.current = json.id
    setView(fitted(map, size))
  }, [json.id, size, map.width, map.height])

  useEffect(() => {
    const { x, y } = props.moved
    if (!x && !y) return
    setView((current) => ({ ...current, x: current.x - x * CELL * current.zoom, y: current.y - y * CELL * current.zoom }))
  }, [props.moved.id])

  useEffect(() => {
    const element = canvas.current
    if (!element) return
    const wheel = (event: WheelEvent) => {
      event.preventDefault()
      const box = element.getBoundingClientRect()
      const factor = Math.exp(-event.deltaY * (event.ctrlKey ? 0.01 : 0.0015))
      setView((current) => zoomedAt(current, factor, event.clientX - box.left, event.clientY - box.top))
    }
    element.addEventListener('wheel', wheel, { passive: false })
    return () => element.removeEventListener('wheel', wheel)
  }, [])

  useEffect(() => {
    const key = (held: boolean) => (event: KeyboardEvent) => {
      if (event.code !== 'Space' || typing(event.target)) return
      event.preventDefault()
      setSpaceHeld(held)
    }
    const [press, release] = [key(true), key(false)]
    window.addEventListener('keydown', press)
    window.addEventListener('keyup', release)
    return () => {
      window.removeEventListener('keydown', press)
      window.removeEventListener('keyup', release)
    }
  }, [])

  useEffect(() => {
    setBlinkOn(true)
    if (!props.flash) return
    const timer = setInterval(() => setBlinkOn((on) => !on), BLINK_MS)
    return () => clearInterval(timer)
  }, [props.flash])

  useEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    if (ctx)
      draw(ctx, {
        json,
        built,
        selection,
        target,
        tool: props.options.tool,
        hover,
        drag,
        view,
        size,
        vertex: props.vertex ?? null,
        doorEnd: props.doorEnd ?? null,
        handle: props.handle ?? null,
        flash: blinkOn ? (props.flash ?? null) : null,
      })
  }, [
    json,
    built,
    selection,
    target,
    props.options.tool,
    hover,
    drag,
    pending,
    view,
    size,
    props.vertex,
    props.doorEnd,
    props.handle,
    props.flash,
    blinkOn,
  ])

  const atOf = (event: React.MouseEvent<HTMLCanvasElement>): At => {
    const box = event.currentTarget.getBoundingClientRect()
    const point = mapPoint(view, event.clientX - box.left, event.clientY - box.top, CELL)
    return { cell: { x: Math.floor(point.x), y: Math.floor(point.y) }, point, shift: event.shiftKey }
  }

  const startPan = (event: React.MouseEvent) => {
    panning.current = { x: event.clientX, y: event.clientY, view }
    setPanned(true)
  }

  const stopPan = () => {
    panning.current = null
    setPanned(false)
  }

  // Rooms and corridors are not items: a right drag over them keeps panning.
  const openMenu = (event: React.MouseEvent<HTMLCanvasElement>) => {
    const { cell, point } = atOf(event)
    const hit = pick(json, built, cell.x, cell.y, point)
    if (!hit || hit.type === 'room' || hit.type === 'corridor') return false
    const box = event.currentTarget.getBoundingClientRect()
    props.onSelect(hit)
    setMenu({ x: event.clientX - box.left, y: event.clientY - box.top, selection: hit })
    return true
  }

  const cursor = panned ? 'grabbing' : spaceHeld ? 'grab' : cursorOf(props.options.tool, grabbing, drag?.resize)

  return (
    <div className="map2d" ref={frame}>
      <canvas
        ref={canvas}
        style={{ cursor }}
        width={size.width}
        height={size.height}
        onContextMenu={(event) => event.preventDefault()}
        onMouseDown={(event) => {
          if (event.button === 2 && openMenu(event)) return
          if (event.button === 1 || event.button === 2 || (event.button === 0 && spaceHeld)) {
            event.preventDefault()
            return startPan(event)
          }
          if (event.button === 0) down(atOf(event))
        }}
        onMouseMove={(event) => {
          const start = panning.current
          if (start) return setView(pannedBy(start.view, event.clientX - start.x, event.clientY - start.y))
          const at = atOf(event)
          setPointed((current) => (current?.x === at.cell.x && current?.y === at.cell.y ? current : at.cell))
          move(at)
        }}
        onMouseUp={(event) => {
          if (panning.current) return stopPan()
          if (event.button === 0) up(atOf(event))
        }}
        onMouseLeave={() => {
          stopPan()
          setPointed(null)
          leave()
        }}
      />
      <div className="map-corner">
        <CellCoordinates cell={pointed} />
        {children}
      </div>
      {menu && (
        <ContextMenu
          x={menu.x}
          y={menu.y}
          onDuplicate={() => props.onOutcome(duplicate(json, menu.selection))}
          onDelete={() => props.onOutcome(erase(json, menu.selection))}
          onClose={closeMenu}
        />
      )}
      <ZoomControls
        zoom={view.zoom}
        onZoom={(factor) => setView((current) => zoomedAt(current, factor, size.width / 2, size.height / 2))}
        onFit={() => setView(fitted(map, size))}
      />
    </div>
  )
}
