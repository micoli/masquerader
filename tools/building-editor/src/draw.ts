import { BEACON_MODEL, type Building, ELDER_SIGN_MODEL, SABOTAGE_MODELS, taskModel } from '../../../src/shared/building/building'
import type { BuildingJson } from '../../../src/shared/building/buildingSchema'
import { type Area, angleOf, type Rect } from '../../../src/shared/building/furnish'
import { isPolygonJson } from '../../../src/shared/building/geometry'
import { coneOf } from './cone'
import { type DoorEnd, endsOf } from './doorEdits'
import { corridorsOf, type Handle, rectAt, roomsOf, SABOTAGE_KINDS, SABOTAGE_MARKS, type Selection, sameSelection, shapeAt } from './edits'
import { alphaOf } from './focus'
import { colourOf, fixtureFootprint } from './geometry'
import type { Cell, Tool } from './tools'
import type { Drag } from './usePointerTools'
import type { Size, View } from './view'
import { type Band, bandsOf } from './wallBands'

export const CELL = 24

interface Scene {
  json: BuildingJson
  built: Building | null
  selection: Selection | null
  target: Selection | null
  tool: Tool
  hover: Cell | null
  drag: Drag | null
  view: View
  size: Size
  vertex: number | null
  doorEnd: DoorEnd | null
  handle: Handle | null
  flash: Cell | null
}

const TASK_LETTER: Record<string, string> = {
  wires: 'W',
  swipe: 'S',
  keypad: 'K',
  targets: 'T',
  transfer: 'G',
  delivery: 'D',
  mice: 'M',
  cups: 'C',
  piano: 'P',
  champagne: 'H',
  masks: 'A',
  candelabra: 'L',
  oscilloscope: 'O',
  books: 'B',
  laser: 'R',
  rings: 'N',
  morse: 'E',
  vials: 'V',
  codex: 'X',
  robot: 'Y',
  levers: 'F',
}

const marker = (ctx: CanvasRenderingContext2D, x: number, y: number, colour: string, label: string, highlight: string | null) => {
  ctx.fillStyle = colour
  ctx.beginPath()
  ctx.arc(x * CELL, y * CELL, CELL * 0.36, 0, Math.PI * 2)
  ctx.fill()
  ctx.lineWidth = highlight ? 3 : 1
  ctx.strokeStyle = highlight ?? '#000'
  ctx.stroke()
  ctx.fillStyle = '#000'
  ctx.font = 'bold 11px sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(label, x * CELL, y * CELL + 1)
}

const drawFacing = (ctx: CanvasRenderingContext2D, { x, y, turn }: { x: number; y: number; turn: number }) => {
  const angle = angleOf(turn)
  ctx.beginPath()
  ctx.moveTo(x * CELL, y * CELL)
  ctx.lineTo((x + Math.sin(angle) * 0.7) * CELL, (y + Math.cos(angle) * 0.7) * CELL)
  ctx.stroke()
}

const trace = (ctx: CanvasRenderingContext2D, { x, y, width, height, points }: Area) => {
  ctx.beginPath()
  if (!points) return ctx.rect(x * CELL, y * CELL, width * CELL, height * CELL)
  points.forEach((point, i) => (i ? ctx.lineTo(point.x * CELL, point.y * CELL) : ctx.moveTo(point.x * CELL, point.y * CELL)))
  ctx.closePath()
}

const BAND_COLOURS = { floor: '#5b5270', outside: '#3a3350' }

const drawBands = (ctx: CanvasRenderingContext2D, bands: Band[]) =>
  (['floor', 'outside'] as const).forEach((side) => {
    ctx.fillStyle = BAND_COLOURS[side]
    bands
      .filter((band) => band.side === side)
      .forEach(({ corners }) => {
        ctx.beginPath()
        corners.forEach(({ x, y }, i) => (i ? ctx.lineTo(x * CELL, y * CELL) : ctx.moveTo(x * CELL, y * CELL)))
        ctx.closePath()
        ctx.fill()
      })
  })

const drawVertices = (ctx: CanvasRenderingContext2D, points: [number, number][], active: number | null) => {
  ctx.strokeStyle = '#fff'
  ctx.lineWidth = 1.5
  points.forEach(([x, y], i) => {
    const [nx, ny] = points[(i + 1) % points.length]!
    ctx.fillStyle = 'rgba(167, 139, 250, 0.6)'
    ctx.beginPath()
    ctx.arc(((x + nx) / 2) * CELL, ((y + ny) / 2) * CELL, 4, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = i === active ? '#facc15' : '#a78bfa'
    const half = i === active ? 7 : 5
    ctx.fillRect(x * CELL - half, y * CELL - half, half * 2, half * 2)
    ctx.strokeRect(x * CELL - half, y * CELL - half, half * 2, half * 2)
  })
}

const drawEnds = (ctx: CanvasRenderingContext2D, ends: [number, number][], active: number) => {
  ctx.strokeStyle = '#fff'
  ctx.lineWidth = 1.5
  ctx.fillStyle = '#a78bfa'
  ends.forEach(([x, y], i) => {
    const half = i === active ? 7 : 5
    ctx.fillStyle = i === active ? '#facc15' : '#a78bfa'
    ctx.fillRect(x * CELL - half, y * CELL - half, half * 2, half * 2)
    ctx.strokeRect(x * CELL - half, y * CELL - half, half * 2, half * 2)
  })
}

const drawHandles = (ctx: CanvasRenderingContext2D, r: Rect, active: Handle | null) => {
  const [activeX, activeY] = active ? [active.west ? 0 : active.east ? 2 : 1, active.north ? 0 : active.south ? 2 : 1] : [-1, -1]
  const xs = [r.x, r.x + r.width / 2, r.x + r.width]
  const ys = [r.y, r.y + r.height / 2, r.y + r.height]
  ctx.fillStyle = '#a78bfa'
  ctx.strokeStyle = '#fff'
  ctx.lineWidth = 1.5
  xs.forEach((x, i) =>
    ys.forEach((y, k) => {
      if (i === 1 && k === 1) return
      const half = i === activeX && k === activeY ? 6 : 4
      ctx.fillStyle = half === 6 ? '#facc15' : '#a78bfa'
      ctx.fillRect(x * CELL - half, y * CELL - half, half * 2, half * 2)
      ctx.strokeRect(x * CELL - half, y * CELL - half, half * 2, half * 2)
    }),
  )
}

export const draw = (
  ctx: CanvasRenderingContext2D,
  { json, built, selection, target, tool, hover, drag, view, size, vertex, doorEnd: activeEnd, handle, flash }: Scene,
) => {
  const lit = (candidate: Selection) => sameSelection(selection, candidate) || sameSelection(target, candidate)
  const ink = (candidate: Selection) => (tool === 'erase' && sameSelection(target, candidate) ? '#ff4d4d' : '#fff')
  const glow = (candidate: Selection) => (lit(candidate) ? ink(candidate) : null)
  const alpha = (layer: Parameters<typeof alphaOf>[1]) => alphaOf(tool, layer)
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, size.width, size.height)
  ctx.setTransform(view.zoom, 0, 0, view.zoom, view.x, view.y)
  ctx.fillStyle = '#16131f'
  ctx.fillRect(0, 0, json.width * CELL, json.height * CELL)

  ctx.fillStyle = '#7a4e33'
  const rooms = roomsOf(json)
  const corridors = corridorsOf(json)
  ;[...Object.values(rooms), ...corridors].forEach((area) => {
    trace(ctx, area)
    ctx.fill()
  })
  if (built) drawBands(ctx, bandsOf(built))
  ctx.strokeStyle = 'rgba(255,255,255,0.08)'
  ctx.lineWidth = 1
  for (let x = 0; x <= json.width; x++) ctx.strokeRect(x * CELL, 0, 0, json.height * CELL)
  for (let y = 0; y <= json.height; y++) ctx.strokeRect(0, y * CELL, json.width * CELL, 0)
  ctx.strokeStyle = 'rgba(255,255,255,0.16)'
  ctx.lineWidth = 1 / view.zoom
  ctx.setLineDash([4 / view.zoom, 4 / view.zoom])
  ctx.beginPath()
  for (let x = 0; x < json.width; x++) {
    ctx.moveTo((x + 0.5) * CELL, 0)
    ctx.lineTo((x + 0.5) * CELL, json.height * CELL)
  }
  for (let y = 0; y < json.height; y++) {
    ctx.moveTo(0, (y + 0.5) * CELL)
    ctx.lineTo(json.width * CELL, (y + 0.5) * CELL)
  }
  ctx.stroke()
  ctx.setLineDash([])

  ctx.globalAlpha = alpha('rooms')
  ctx.font = '13px sans-serif'
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  Object.entries(rooms).forEach(([name, r]) => {
    const selected = lit({ type: 'room', name })
    ctx.strokeStyle = selected ? ink({ type: 'room', name }) : '#d8c39a'
    ctx.lineWidth = selected ? 3 : 1.5
    trace(ctx, r)
    ctx.stroke()
    ctx.fillStyle = 'rgba(255,255,255,0.55)'
    ctx.fillText(name + (json.spawnRoom === name ? ' ★' : ''), r.x * CELL + 4, r.y * CELL + 3)
  })
  corridors.forEach((c, i) => {
    if (!lit({ type: 'corridor', index: i })) return
    ctx.strokeStyle = ink({ type: 'corridor', index: i })
    ctx.lineWidth = 3
    trace(ctx, c)
    ctx.stroke()
  })
  json.doors.forEach(({ from, to }, i) => {
    const selected = lit({ type: 'door', index: i })
    ctx.strokeStyle = selected ? ink({ type: 'door', index: i }) : '#ff9f43'
    ctx.lineWidth = selected ? 6 : 4
    ctx.beginPath()
    ctx.moveTo(from[0] * CELL, from[1] * CELL)
    ctx.lineTo(to[0] * CELL, to[1] * CELL)
    ctx.stroke()
  })
  const doorEnds = selection?.type === 'door' && tool === 'select' ? endsOf(json, selection.index) : undefined
  if (doorEnds) drawEnds(ctx, [doorEnds.low, doorEnds.high], activeEnd === 'low' ? 0 : activeEnd === 'high' ? 1 : -1)
  const shape = shapeAt(json, selection)
  if (shape && isPolygonJson(shape) && tool === 'select') drawVertices(ctx, shape.points, vertex)
  const grabbed = rectAt(json, selection)
  if (grabbed && tool === 'select') drawHandles(ctx, grabbed, handle)

  ctx.globalAlpha = 1
  if (built) {
    ctx.globalAlpha = alpha('furniture')
    built.furnishings.forEach((prop, i) => {
      const selected = lit({ type: 'furnishing', index: i })
      ctx.fillStyle = colourOf(prop.model)
      ctx.strokeStyle = selected ? ink({ type: 'furnishing', index: i }) : 'rgba(0,0,0,0.6)'
      ctx.lineWidth = selected ? 3 : 1
      if (prop.cells.length) {
        prop.cells.forEach((c) => {
          ctx.fillRect(c.x * CELL + 1, c.y * CELL + 1, CELL - 2, CELL - 2)
          ctx.strokeRect(c.x * CELL + 1, c.y * CELL + 1, CELL - 2, CELL - 2)
        })
        const first = prop.cells[0]!
        ctx.fillStyle = '#fff'
        ctx.font = '9px sans-serif'
        ctx.textAlign = 'left'
        ctx.textBaseline = 'top'
        ctx.fillText(prop.model.slice(0, 4), first.x * CELL + 3, first.y * CELL + 3)
        drawFacing(ctx, prop)
        return
      }
      ctx.globalAlpha = alpha('furniture') * 0.55
      ctx.beginPath()
      ctx.arc(prop.x * CELL, prop.y * CELL, CELL * 0.3, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = alpha('furniture')
      ctx.stroke()
      drawFacing(ctx, prop)
    })
    ctx.globalAlpha = alpha('stations')
    const stations = [
      ...built.templates.flatMap(({ kind, stations }) => stations.map((station) => ({ station, model: taskModel(kind, built.universe) }))),
      ...SABOTAGE_KINDS.flatMap((kind) => built.sabotage[kind].map((station) => ({ station, model: SABOTAGE_MODELS[kind] }))),
      ...built.beacons.map((station) => ({ station, model: BEACON_MODEL })),
      ...built.elderSigns.map((station) => ({ station, model: ELDER_SIGN_MODEL })),
    ]
    stations.forEach(({ station, model }) => {
      if (!station.prop) return
      const { x, y, width, height } = fixtureFootprint(model, station.prop, station.turn)
      ctx.strokeStyle = 'rgba(255, 214, 10, 0.8)'
      ctx.fillStyle = 'rgba(255, 214, 10, 0.18)'
      ctx.lineWidth = 1.5
      ctx.fillRect(x * CELL + 2, y * CELL + 2, width * CELL - 4, height * CELL - 4)
      ctx.strokeRect(x * CELL + 2, y * CELL + 2, width * CELL - 4, height * CELL - 4)
      for (let i = 1; i < width; i++) {
        ctx.beginPath()
        ctx.moveTo((x + i) * CELL, y * CELL + 2)
        ctx.lineTo((x + i) * CELL, (y + height) * CELL - 2)
        ctx.stroke()
      }
      for (let j = 1; j < height; j++) {
        ctx.beginPath()
        ctx.moveTo(x * CELL + 2, (y + j) * CELL)
        ctx.lineTo((x + width) * CELL - 2, (y + j) * CELL)
        ctx.stroke()
      }
      ctx.beginPath()
      ctx.moveTo(station.prop.x * CELL, station.prop.y * CELL)
      ctx.lineTo(station.x * CELL, station.y * CELL)
      ctx.stroke()
    })
    built.beacons.forEach((s) => marker(ctx, s.x, s.y, '#a78bfa', 'BC', null))
    built.elderSigns.forEach((s) => marker(ctx, s.x, s.y, '#4ade80', 'ES', null))
    built.screens.forEach((s, index) => marker(ctx, s.x, s.y, '#38bdf8', 'TV', glow({ type: 'screen', index })))
    built.cameras.forEach((camera) => {
      const index = (json.cameras ?? []).findIndex((other) => other.index === camera.index)
      const lines = coneOf(camera)
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.6)'
      ctx.fillStyle = 'rgba(56, 189, 248, 0.12)'
      ctx.lineWidth = 1
      ctx.beginPath()
      lines.forEach(({ x, y }, i) => (i ? ctx.lineTo(x * CELL, y * CELL) : ctx.moveTo(x * CELL, y * CELL)))
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
      marker(ctx, camera.x, camera.y, '#38bdf8', String(camera.index), glow({ type: 'camera', index }))
    })
    built.templates.forEach(({ kind, stations }, template) =>
      stations.forEach((s, step) => marker(ctx, s.x, s.y, '#ffd60a', TASK_LETTER[kind] ?? '?', glow({ type: 'station', template, step }))),
    )
    ctx.globalAlpha = alpha('vents')
    built.passages.forEach((vents, passage) =>
      vents.forEach((v, index) => marker(ctx, v.x, v.y, '#9aa0b4', String(passage), glow({ type: 'vent', passage, index }))),
    )
    ctx.globalAlpha = alpha('sabotage')
    SABOTAGE_KINDS.forEach((kind) =>
      built.sabotage[kind].forEach((s, index) =>
        marker(ctx, s.x, s.y, '#ff4d4d', SABOTAGE_MARKS[kind], glow({ type: 'sabotage', kind, index })),
      ),
    )
    ctx.globalAlpha = alpha('spawn')
    marker(ctx, built.spawn.x, built.spawn.y, '#34d399', '★', null)
  }
  ctx.globalAlpha = 1

  if (flash) {
    ctx.fillStyle = 'rgba(255, 59, 59, 0.7)'
    ctx.fillRect(flash.x * CELL, flash.y * CELL, CELL, CELL)
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 2 / view.zoom
    ctx.strokeRect(flash.x * CELL, flash.y * CELL, CELL, CELL)
  }

  const magnetised = (drag: Drag) => !!(drag.vertex || drag.doorEnd) || tool === 'room' || tool === 'corridor'
  if (drag && magnetised(drag) && drag.snap.aligned) {
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.6)'
    ctx.lineWidth = 1 / view.zoom
    ctx.setLineDash([6 / view.zoom, 4 / view.zoom])
    ctx.beginPath()
    if (drag.snap.aligned.x) {
      ctx.moveTo(drag.snap.x * CELL, 0)
      ctx.lineTo(drag.snap.x * CELL, json.height * CELL)
    }
    if (drag.snap.aligned.y) {
      ctx.moveTo(0, drag.snap.y * CELL)
      ctx.lineTo(json.width * CELL, drag.snap.y * CELL)
    }
    ctx.stroke()
    ctx.setLineDash([])
  }
  if (drag && magnetised(drag)) {
    ctx.strokeStyle = drag.snap.exact ? '#22d3ee' : 'rgba(255,255,255,0.7)'
    ctx.lineWidth = 2 / view.zoom
    ctx.beginPath()
    ctx.arc(drag.snap.x * CELL, drag.snap.y * CELL, (drag.snap.exact ? 9 : 6) / view.zoom, 0, Math.PI * 2)
    ctx.stroke()
  }
  if (drag?.outline) {
    ctx.strokeStyle = '#a78bfa'
    ctx.lineWidth = drag.outline.length > 2 ? 2 : 6
    ctx.globalAlpha = 0.75
    ctx.beginPath()
    drag.outline.forEach(({ x, y }, i) => (i ? ctx.lineTo(x * CELL, y * CELL) : ctx.moveTo(x * CELL, y * CELL)))
    if (drag.outline.length > 2) ctx.closePath()
    ctx.stroke()
    ctx.globalAlpha = 1
  }
  if (drag?.preview) {
    const { x, y, width, height } = drag.preview
    ctx.strokeStyle = '#a78bfa'
    ctx.lineWidth = 2
    ctx.strokeRect(x * CELL, y * CELL, width * CELL, height * CELL)
  }
  const freeform = tool === 'room' || tool === 'corridor' || tool === 'door'
  if (hover && !freeform) {
    ctx.strokeStyle = tool === 'erase' ? '#ff4d4d' : 'rgba(255,255,255,0.5)'
    ctx.lineWidth = tool === 'erase' ? 2 : 1
    ctx.strokeRect(hover.x * CELL, hover.y * CELL, CELL, CELL)
  }
}
