import * as THREE from 'three'
import type { Building } from '../shared/building/building'
import { propOf } from '../shared/building/decor'
import type { Performance, TaskKind } from '../shared/core/types'

// What everyone in sight sees at the station of a visual task; time is in seconds.
export interface PerformanceEffect {
  group: THREE.Group
  animate: (time: number) => void
  dispose: () => void
}

const sphere = new THREE.IcosahedronGeometry(1, 1)
const stem = new THREE.BoxGeometry(0.025, 0.22, 0.025)
const cone = new THREE.ConeGeometry(1, 1, 8)
const cork = new THREE.CylinderGeometry(0.06, 0.045, 0.1, 8)

// Tips of the three wicks of the candelabra stand.
const WICKS = [
  [-0.2, 1.01],
  [0, 1.07],
  [0.2, 1.01],
] as const
const NOTES = 5
const NOTE_SCALE = 1.8
const NOTE_PERIOD = 1.8
const NOTE_COLORS = [0xff5fa2, 0x5ad1ff, 0xffd60a]
const BUBBLES = 14
const BUBBLE_PERIOD = 1.2
const CORK_PERIOD = 1.4

type Build = (group: THREE.Group, paint: (color: number, opacity?: number) => THREE.Material) => PerformanceEffect['animate']

const mesh = (group: THREE.Group, geometry: THREE.BufferGeometry, material: THREE.Material) => {
  const object = new THREE.Mesh(geometry, material)
  group.add(object)
  return object
}

const candles: Build = (group, paint) => {
  const fire = paint(0xffb324)
  const flames = WICKS.map(([x, y]) => {
    const flame = mesh(group, cone, fire)
    flame.position.set(x, y + 0.08, 0)
    return flame
  })
  const halo = mesh(group, sphere, paint(0xffd873, 0.22))
  halo.position.y = 1.1
  return (time) => {
    flames.forEach((flame, i) => flame.scale.set(0.06, 0.17 + 0.03 * Math.sin(time * 11 + i * 2), 0.06))
    halo.scale.setScalar(0.5 + 0.04 * Math.sin(time * 7))
  }
}

const music: Build = (group, paint) => {
  const notes = Array.from({ length: NOTES }, (_, i) => {
    const note = new THREE.Group()
    const material = paint(NOTE_COLORS[i % NOTE_COLORS.length]!)
    mesh(note, sphere, material).scale.set(0.09, 0.065, 0.065)
    mesh(note, stem, material).position.set(0.075, 0.11, 0)
    group.add(note)
    return note
  })
  return (time) =>
    notes.forEach((note, i) => {
      const phase = (time / NOTE_PERIOD + i / NOTES) % 1
      note.position.set(0.8 * Math.sin(i * 2.4 + phase * 3), 1.1 + phase * 1.4, 0.3 * Math.cos(i * 1.7))
      note.scale.setScalar(NOTE_SCALE * Math.sin(phase * Math.PI))
    })
}

const champagne: Build = (group, paint) => {
  const stopper = mesh(group, cork, paint(0xc8a165))
  const foam = paint(0xfff3c4)
  const bubbles = Array.from({ length: BUBBLES }, () => mesh(group, sphere, foam))
  return (time) => {
    const shot = (time / CORK_PERIOD) % 1
    stopper.position.set(shot * 0.5, 1.1 + 4 * shot * (1 - shot), 0)
    stopper.rotation.z = shot * 12
    bubbles.forEach((bubble, i) => {
      const phase = (time / BUBBLE_PERIOD + i / BUBBLES) % 1
      const turn = i * 2.4
      bubble.position.set(Math.cos(turn) * phase * 0.5, 1.05 + 1.6 * phase * (1 - phase), Math.sin(turn) * phase * 0.5)
      bubble.scale.setScalar(0.08 * (1 - phase) + 0.03)
    })
  }
}

const BUILDS: Partial<Record<TaskKind, Build>> = { candelabra: candles, piano: music, champagne }

export const createPerformanceEffect = ({ kind, station }: Performance, building: Building): PerformanceEffect => {
  const group = new THREE.Group()
  const { x, y } = propOf(building, station)
  group.position.set(x, 0, y)
  const materials: THREE.Material[] = []
  const paint = (color: number, opacity = 1) => {
    const material = new THREE.MeshBasicMaterial({ color, opacity, transparent: opacity < 1, depthWrite: opacity === 1 })
    materials.push(material)
    return material
  }
  const animate = BUILDS[kind]?.(group, paint) ?? (() => {})
  return { group, animate, dispose: () => materials.forEach((material) => material.dispose()) }
}
