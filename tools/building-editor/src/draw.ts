import type { Building } from '../../../src/shared/building/building'
import type { BuildingJson } from '../../../src/shared/building/buildingSchema'
import type { Rect } from '../../../src/shared/building/furnish'
import { rectAt, SABOTAGE_KINDS, SABOTAGE_MARKS, type Selection } from './edits'
import { alphaOf } from './focus'
import { colourOf } from './geometry'
import type { Cell, Tool } from './tools'
import type { Drag } from './usePointerTools'

export const CELL = 24

interface Scene {
  json: BuildingJson
  built: Building | null
  selection: Selection | null
  tool: Tool
  hover: Cell | null
  drag: Drag | null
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

const marker = (ctx: CanvasRenderingContext2D, x: number, y: number, colour: string, label: string, selected: boolean) => {
  ctx.fillStyle = colour
  ctx.beginPath()
  ctx.arc(x * CELL, y * CELL, CELL * 0.36, 0, Math.PI * 2)
  ctx.fill()
  ctx.lineWidth = selected ? 3 : 1
  ctx.strokeStyle = selected ? '#fff' : '#000'
  ctx.stroke()
  ctx.fillStyle = '#000'
  ctx.font = 'bold 11px sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(label, x * CELL, y * CELL + 1)
}

const drawHandles = (ctx: CanvasRenderingContext2D, r: Rect) => {
  const xs = [r.x, r.x + r.width / 2, r.x + r.width]
  const ys = [r.y, r.y + r.height / 2, r.y + r.height]
  ctx.fillStyle = '#a78bfa'
  ctx.strokeStyle = '#fff'
  ctx.lineWidth = 1.5
  xs.forEach((x, i) =>
    ys.forEach((y, k) => {
      if (i === 1 && k === 1) return
      ctx.fillRect(x * CELL - 4, y * CELL - 4, 8, 8)
      ctx.strokeRect(x * CELL - 4, y * CELL - 4, 8, 8)
    }),
  )
}

export const draw = (ctx: CanvasRenderingContext2D, { json, built, selection, tool, hover, drag }: Scene) => {
  const alpha = (layer: Parameters<typeof alphaOf>[1]) => alphaOf(tool, layer)
  ctx.fillStyle = '#16131f'
  ctx.fillRect(0, 0, json.width * CELL, json.height * CELL)

  ctx.fillStyle = '#7a4e33'
  const floor = [...Object.values(json.rooms), ...json.corridors]
  floor.forEach((r) => ctx.fillRect(r.x * CELL, r.y * CELL, r.width * CELL, r.height * CELL))
  ctx.strokeStyle = 'rgba(255,255,255,0.08)'
  ctx.lineWidth = 1
  for (let x = 0; x <= json.width; x++) ctx.strokeRect(x * CELL, 0, 0, json.height * CELL)
  for (let y = 0; y <= json.height; y++) ctx.strokeRect(0, y * CELL, json.width * CELL, 0)

  ctx.globalAlpha = alpha('rooms')
  ctx.font = '13px sans-serif'
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  Object.entries(json.rooms).forEach(([name, r]) => {
    const selected = selection?.type === 'room' && selection.name === name
    ctx.strokeStyle = selected ? '#fff' : '#d8c39a'
    ctx.lineWidth = selected ? 3 : 1.5
    ctx.strokeRect(r.x * CELL, r.y * CELL, r.width * CELL, r.height * CELL)
    ctx.fillStyle = 'rgba(255,255,255,0.55)'
    ctx.fillText(name + (json.spawnRoom === name ? ' ★' : ''), r.x * CELL + 4, r.y * CELL + 3)
  })
  json.corridors.forEach((c, i) => {
    if (selection?.type !== 'corridor' || selection.index !== i) return
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 3
    ctx.strokeRect(c.x * CELL, c.y * CELL, c.width * CELL, c.height * CELL)
  })
  const grabbed = rectAt(json, selection)
  if (grabbed && tool === 'select') drawHandles(ctx, grabbed)

  ctx.globalAlpha = 1
  if (built) {
    ctx.globalAlpha = alpha('furniture')
    built.furnishings.forEach((prop, i) => {
      const selected = selection?.type === 'furnishing' && selection.index === i
      ctx.fillStyle = colourOf(prop.model)
      ctx.strokeStyle = selected ? '#fff' : 'rgba(0,0,0,0.6)'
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
        return
      }
      ctx.globalAlpha = alpha('furniture') * 0.55
      ctx.beginPath()
      ctx.arc(prop.x * CELL, prop.y * CELL, CELL * 0.3, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = alpha('furniture')
      ctx.stroke()
    })
    ctx.globalAlpha = alpha('stations')
    built.templates.forEach(({ kind, stations }, template) =>
      stations.forEach((s, step) =>
        marker(
          ctx,
          s.x,
          s.y,
          '#ffd60a',
          TASK_LETTER[kind] ?? '?',
          selection?.type === 'station' && selection.template === template && selection.step === step,
        ),
      ),
    )
    ctx.globalAlpha = alpha('vents')
    built.passages.forEach((vents, passage) =>
      vents.forEach((v, index) =>
        marker(
          ctx,
          v.x,
          v.y,
          '#9aa0b4',
          String(passage),
          selection?.type === 'vent' && selection.passage === passage && selection.index === index,
        ),
      ),
    )
    ctx.globalAlpha = alpha('sabotage')
    SABOTAGE_KINDS.forEach((kind) =>
      built.sabotage[kind].forEach((s, index) =>
        marker(
          ctx,
          s.x,
          s.y,
          '#ff4d4d',
          SABOTAGE_MARKS[kind],
          selection?.type === 'sabotage' && selection.kind === kind && selection.index === index,
        ),
      ),
    )
    ctx.globalAlpha = alpha('spawn')
    marker(ctx, built.spawn.x, built.spawn.y, '#34d399', '★', false)
  }
  ctx.globalAlpha = 1

  if (drag?.preview) {
    const { x, y, width, height } = drag.preview
    ctx.strokeStyle = '#a78bfa'
    ctx.lineWidth = 2
    ctx.strokeRect(x * CELL, y * CELL, width * CELL, height * CELL)
  }
  if (hover) {
    ctx.strokeStyle = tool === 'erase' ? '#ff4d4d' : 'rgba(255,255,255,0.5)'
    ctx.lineWidth = tool === 'erase' ? 2 : 1
    ctx.strokeRect(hover.x * CELL, hover.y * CELL, CELL, CELL)
  }
}
