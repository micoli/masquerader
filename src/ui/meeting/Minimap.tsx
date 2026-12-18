import { type PointerEvent, useEffect, useRef, useState } from 'react'
import { useI18n } from '../../i18n/language'
import type { Building } from '../../shared/building/building'
import type { Area } from '../../shared/building/furnish'
import { centerOf } from '../../shared/building/furnish'
import { locate, sameSpot } from '../../shared/building/locate'
import type { Point, Spot } from '../../shared/core/types'

interface Props {
  building: Building
  here: Spot | null
}

// Same angle as the game camera: the plan turned a quarter-eighth, its depth foreshortened by the camera elevation.
const FORESHORTENING = Math.sin(Math.atan(1 / Math.SQRT2))

const project = ({ x, y }: Point): Point => ({ x: (x - y) / Math.SQRT2, y: ((x + y) / Math.SQRT2) * FORESHORTENING })

const outlineOf = ({ x, y, width, height, points }: Area): Point[] =>
  points ?? [
    { x, y },
    { x: x + width, y },
    { x: x + width, y: y + height },
    { x, y: y + height },
  ]

const pathOf = (area: Area) =>
  `${outlineOf(area)
    .map((point) => project(point))
    .map(({ x, y }, index) => `${index ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`)
    .join('')}Z`

const MARGIN = 0.5
const MAX_ZOOM = 6
const ZOOM_STEP = 1.25

interface Box {
  x: number
  y: number
  width: number
  height: number
}

// Keeps the zoomed view inside the whole map.
const clamp = (view: Box, whole: Box): Box => ({
  ...view,
  x: Math.min(Math.max(view.x, whole.x), whole.x + whole.width - view.width),
  y: Math.min(Math.max(view.y, whole.y), whole.y + whole.height - view.height),
})

// Scales the view by `factor` around `anchor`, a point of the map that stays where it is on screen.
const zoomed = (view: Box, whole: Box, factor: number, anchor: Point, share: Point): Box => {
  const width = Math.min(Math.max(view.width / factor, whole.width / MAX_ZOOM), whole.width)
  const height = (width * whole.height) / whole.width
  return clamp({ x: anchor.x - share.x * width, y: anchor.y - share.y * height, width, height }, whole)
}

export const Minimap = ({ building, here }: Props) => {
  const { t } = useI18n()
  const rooms = Object.entries(building.rooms)
  const corridors = building.corridors.map((corridor) => ({
    corridor,
    current: !!here && 'between' in here && corridorHere(building, corridor, here),
  }))
  const corners = [...rooms.map(([, area]) => area), ...building.corridors].flatMap((area) => outlineOf(area).map(project))
  const left = Math.min(...corners.map(({ x }) => x)) - MARGIN
  const top = Math.min(...corners.map(({ y }) => y)) - MARGIN
  const whole: Box = {
    x: left,
    y: top,
    width: Math.max(...corners.map(({ x }) => x)) + MARGIN - left,
    height: Math.max(...corners.map(({ y }) => y)) + MARGIN - top,
  }
  const [view, setView] = useState(whole)
  const svg = useRef<SVGSVGElement>(null)
  const drag = useRef<Point | null>(null)
  const zoomedIn = view.width < whole.width

  const toMap = (clientX: number, clientY: number): Point | null => {
    const matrix = svg.current?.getScreenCTM()
    if (!matrix) return null
    return new DOMPoint(clientX, clientY).matrixTransform(matrix.inverse())
  }

  const zoomAt = (factor: number, clientX?: number, clientY?: number) =>
    setView((current) => {
      const rect = svg.current?.getBoundingClientRect()
      const at = clientX !== undefined && clientY !== undefined ? toMap(clientX, clientY) : null
      const anchor = at ?? { x: current.x + current.width / 2, y: current.y + current.height / 2 }
      const share = at ? { x: (at.x - current.x) / current.width, y: (at.y - current.y) / current.height } : { x: 0.5, y: 0.5 }
      return rect ? zoomed(current, whole, factor, anchor, share) : current
    })

  useEffect(() => {
    const element = svg.current
    if (!element) return
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      zoomAt(event.deltaY < 0 ? ZOOM_STEP : 1 / ZOOM_STEP, event.clientX, event.clientY)
    }
    element.addEventListener('wheel', onWheel, { passive: false })
    return () => element.removeEventListener('wheel', onWheel)
  })

  const startDrag = (event: PointerEvent<SVGSVGElement>) => {
    if (!zoomedIn) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { x: event.clientX, y: event.clientY }
  }

  const moveDrag = (event: PointerEvent<SVGSVGElement>) => {
    const from = drag.current
    const scale = svg.current?.getScreenCTM()?.a
    if (!from || !scale) return
    drag.current = { x: event.clientX, y: event.clientY }
    setView((current) =>
      clamp({ ...current, x: current.x - (event.clientX - from.x) / scale, y: current.y - (event.clientY - from.y) / scale }, whole),
    )
  }

  return (
    <div className="minimap-frame">
      <svg
        ref={svg}
        className="minimap"
        data-zoomed={zoomedIn || undefined}
        viewBox={`${view.x} ${view.y} ${view.width} ${view.height}`}
        role="img"
        aria-label={t.minimap}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
      >
        {corridors.map(({ corridor, current }, index) => (
          <path key={index} d={pathOf(corridor)} data-current={current || undefined} />
        ))}
        {rooms.map(([name, area]) => (
          <path key={name} d={pathOf(area)} data-current={(!!here && 'room' in here && here.room === name) || undefined} />
        ))}
        {rooms.map(([name, area]) => {
          const { x, y } = project(centerOf(area))
          return (
            <text key={name} x={x} y={y}>
              {t.rooms[name] ?? name}
            </text>
          )
        })}
      </svg>
      <div className="minimap-zoom">
        <button type="button" aria-label={t.zoomIn} onClick={() => zoomAt(ZOOM_STEP)}>
          +
        </button>
        <button type="button" aria-label={t.zoomOut} disabled={!zoomedIn} onClick={() => zoomAt(1 / ZOOM_STEP)}>
          −
        </button>
      </div>
    </div>
  )
}

const corridorHere = (building: Building, corridor: Area, here: Spot): boolean => {
  const spot = locate(building, { x: corridor.x + 0.5, y: corridor.y + 0.5 })
  return !!spot && sameSpot(spot, here)
}
