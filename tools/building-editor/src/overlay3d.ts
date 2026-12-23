import * as THREE from 'three'
import type { Building } from '../../../src/shared/building/building'
import type { BuildingJson } from '../../../src/shared/building/buildingSchema'
import { coneOf } from './cone'
import { endsOf } from './doorEdits'
import { corridorsOf, roomsOf, SABOTAGE_KINDS, SABOTAGE_MARKS, type Selection, sameSelection } from './edits'
import { alphaOf, type Layer } from './focus'
import type { Cell, Tool } from './tools'
import type { Drag } from './usePointerTools'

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
const ABOVE = 10

interface Scene {
  json: BuildingJson
  built: Building | null
  selection: Selection | null
  target: Selection | null
  tool: Tool
  hover: Cell | null
  drag: Drag | null
}

const textures = new Map<string, THREE.CanvasTexture>()

const textureOf = (text: string, colour: string): THREE.CanvasTexture => {
  const key = `${text}|${colour}`
  const cached = textures.get(key)
  if (cached) return cached
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 64
  const ctx = canvas.getContext('2d')!
  ctx.font = 'bold 40px sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineWidth = 8
  ctx.strokeStyle = '#000'
  ctx.strokeText(text, 128, 34)
  ctx.fillStyle = colour
  ctx.fillText(text, 128, 34)
  const texture = new THREE.CanvasTexture(canvas)
  textures.set(key, texture)
  return texture
}

const label = (text: string, colour: string, x: number, y: number, z: number, size: number): THREE.Sprite => {
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: textureOf(text, colour), depthTest: false }))
  sprite.scale.set(size * 4, size, 1)
  sprite.position.set(x, y, z)
  sprite.renderOrder = ABOVE + 1
  return sprite
}

const flat = (x: number, z: number, width: number, depth: number, colour: number, opacity: number): THREE.Mesh => {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    new THREE.MeshBasicMaterial({ color: colour, transparent: true, opacity, depthTest: false }),
  )
  mesh.rotation.x = -Math.PI / 2
  mesh.position.set(x + width / 2, 0.07, z + depth / 2)
  mesh.renderOrder = ABOVE
  return mesh
}

const frame = (x: number, z: number, width: number, depth: number, height: number, colour: number): THREE.LineSegments => {
  const box = new THREE.BoxGeometry(width, height, depth)
  const lines = new THREE.LineSegments(new THREE.EdgesGeometry(box), new THREE.LineBasicMaterial({ color: colour, depthTest: false }))
  box.dispose()
  lines.position.set(x + width / 2, height / 2, z + depth / 2)
  lines.renderOrder = ABOVE
  return lines
}

const loop = (points: { x: number; y: number }[], height: number, colour: number): THREE.LineLoop => {
  const geometry = new THREE.BufferGeometry().setFromPoints(points.map(({ x, y }) => new THREE.Vector3(x, height, y)))
  const lines = new THREE.LineLoop(geometry, new THREE.LineBasicMaterial({ color: colour, depthTest: false }))
  lines.renderOrder = ABOVE
  return lines
}

const vertexMarks = (points: { x: number; y: number }[]): THREE.Object3D[] =>
  points.flatMap(({ x, y }, i) => {
    const next = points[(i + 1) % points.length]!
    const mark = (px: number, pz: number, radius: number, colour: number) => {
      const disc = new THREE.Mesh(new THREE.CircleGeometry(radius, 16), new THREE.MeshBasicMaterial({ color: colour, depthTest: false }))
      disc.rotation.x = -Math.PI / 2
      disc.position.set(px, 0.12, pz)
      disc.renderOrder = ABOVE + 2
      return disc
    }
    return [mark(x, y, 0.22, 0xa78bfa), mark((x + next.x) / 2, (y + next.y) / 2, 0.12, 0xffffff)]
  })

const endMarks = (ends: [number, number][]): THREE.Object3D[] =>
  ends.map(([x, y]) => {
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.22, 16), new THREE.MeshBasicMaterial({ color: 0xa78bfa, depthTest: false }))
    disc.rotation.x = -Math.PI / 2
    disc.position.set(x, 0.12, y)
    disc.renderOrder = ABOVE + 2
    return disc
  })

const stroke = (from: { x: number; y: number }, to: { x: number; y: number }, colour: number): THREE.Line => {
  const geometry = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(from.x, 0.3, from.y), new THREE.Vector3(to.x, 0.3, to.y)])
  const line = new THREE.Line(geometry, new THREE.LineBasicMaterial({ color: colour, depthTest: false }))
  line.renderOrder = ABOVE + 1
  return line
}

const pin = (x: number, z: number, colour: number, text: string, highlight: number | null): THREE.Object3D[] => {
  const disc = new THREE.Mesh(new THREE.CircleGeometry(0.36, 20), new THREE.MeshBasicMaterial({ color: colour, depthTest: false }))
  disc.rotation.x = -Math.PI / 2
  disc.position.set(x, 0.08, z)
  disc.renderOrder = ABOVE
  const parts: THREE.Object3D[] = [disc, label(text, '#000000', x, 0.2, z, 0.34)]
  if (highlight !== null) parts.push(frame(x - 0.5, z - 0.5, 1, 1, 0.1, highlight))
  return parts
}

const fade = (objects: THREE.Object3D[], alpha: number): THREE.Object3D[] => {
  if (alpha === 1) return objects
  objects.forEach((object) =>
    object.traverse((child) => {
      const material = (child as THREE.Mesh).material as THREE.Material | undefined
      if (!material) return
      material.transparent = true
      material.opacity *= alpha
    }),
  )
  return objects
}

export const buildOverlay = ({ json, built, selection, target, tool, hover, drag }: Scene): THREE.Group => {
  const group = new THREE.Group()
  const lit = (candidate: Selection) => sameSelection(selection, candidate) || sameSelection(target, candidate)
  const ink = (candidate: Selection) => (tool === 'erase' && sameSelection(target, candidate) ? 0xff4d4d : 0xffffff)
  const glow = (candidate: Selection) => (lit(candidate) ? ink(candidate) : null)
  const add = (layer: Layer, ...objects: THREE.Object3D[]) => group.add(...fade(objects, alphaOf(tool, layer)))
  Object.entries(roomsOf(json)).forEach(([name, r]) => {
    const selected = lit({ type: 'room', name })
    if (sameSelection(selection, { type: 'room', name }) && r.points && tool === 'select') add('rooms', ...vertexMarks(r.points))
    add(
      'rooms',
      r.points
        ? loop(r.points, 0.04, selected ? ink({ type: 'room', name }) : 0xd8c39a)
        : frame(r.x, r.y, r.width, r.height, 0.04, selected ? ink({ type: 'room', name }) : 0xd8c39a),
    )
    add('rooms', label(name + (json.spawnRoom === name ? ' ★' : ''), '#f1e6c8', r.x + r.width / 2, 0.4, r.y + 0.5, 0.45))
  })
  corridorsOf(json).forEach((c, i) => {
    if (!lit({ type: 'corridor', index: i })) return
    if (c.points && sameSelection(selection, { type: 'corridor', index: i }) && tool === 'select') add('rooms', ...vertexMarks(c.points))
    add(
      'rooms',
      c.points
        ? loop(c.points, 0.1, ink({ type: 'corridor', index: i }))
        : frame(c.x, c.y, c.width, c.height, 0.1, ink({ type: 'corridor', index: i })),
    )
  })

  if (built) {
    built.furnishings.forEach((prop, index) => {
      if (!lit({ type: 'furnishing', index })) return
      if (prop.cells.length) prop.cells.forEach((c) => add('furniture', frame(c.x, c.y, 1, 1, 1.1, ink({ type: 'furnishing', index }))))
      else add('furniture', frame(prop.x - 0.4, prop.y - 0.4, 0.8, 0.8, 0.6, ink({ type: 'furnishing', index })))
    })
    built.beacons.forEach((s) => add('stations', ...pin(s.x, s.y, 0xa78bfa, 'BC', null)))
    built.elderSigns.forEach((s) => add('stations', ...pin(s.x, s.y, 0x4ade80, 'ES', null)))
    built.screens.forEach((s, index) => add('stations', ...pin(s.x, s.y, 0x38bdf8, 'TV', glow({ type: 'screen', index }))))
    built.cameras.forEach((camera) => {
      const index = (json.cameras ?? []).findIndex((other) => other.index === camera.index)
      add('stations', loop(coneOf(camera), 0.08, 0x38bdf8))
      add('stations', ...pin(camera.x, camera.y, 0x38bdf8, String(camera.index), glow({ type: 'camera', index })))
    })
    built.templates.forEach(({ kind, stations }, template) =>
      stations.forEach((s, step) =>
        add('stations', ...pin(s.x, s.y, 0xffd60a, TASK_LETTER[kind] ?? '?', glow({ type: 'station', template, step }))),
      ),
    )
    built.passages.forEach((vents, passage) =>
      vents.forEach((v, index) => add('vents', ...pin(v.x, v.y, 0x9aa0b4, String(passage), glow({ type: 'vent', passage, index })))),
    )
    SABOTAGE_KINDS.forEach((kind) =>
      built.sabotage[kind].forEach((s, index) =>
        add('sabotage', ...pin(s.x, s.y, 0xff4d4d, SABOTAGE_MARKS[kind], glow({ type: 'sabotage', kind, index }))),
      ),
    )
    add('spawn', ...pin(built.spawn.x, built.spawn.y, 0x34d399, '★', null))
  }

  json.doors.forEach(({ from, to }, i) => {
    const selected = sameSelection(selection, { type: 'door', index: i })
    add(
      'rooms',
      stroke(
        { x: from[0], y: from[1] },
        { x: to[0], y: to[1] },
        lit({ type: 'door', index: i }) ? ink({ type: 'door', index: i }) : 0xff9f43,
      ),
    )
    const ends = selected && tool === 'select' ? endsOf(json, i) : undefined
    if (ends) add('rooms', ...endMarks([ends.low, ends.high]))
  })
  if (drag?.outline) group.add(loop(drag.outline, 0.1, 0xa78bfa))
  if (drag?.preview) {
    const { x, y, width, height } = drag.preview
    group.add(flat(x, y, width, height, 0xa78bfa, 0.45))
  }
  if (hover) group.add(flat(hover.x, hover.y, 1, 1, 0xffffff, 0.25))
  return group
}

export const disposeOverlay = (group: THREE.Group): void => {
  group.traverse((child) => {
    if (child instanceof THREE.Mesh || child instanceof THREE.LineSegments) {
      child.geometry.dispose()
      ;(child.material as THREE.Material).dispose()
    }
    if (child instanceof THREE.Sprite) child.material.dispose()
  })
}
