import * as THREE from 'three'
import type { Point } from '../shared/core/types'

const HEIGHT = 0.08

// The steps of a scented player, drawn on the floor for the perfumer.
export class ScentTrail {
  readonly group = new THREE.Group()
  private readonly geometry = new THREE.BufferGeometry()
  private readonly material = new THREE.LineBasicMaterial({ color: 0xf0abfc, transparent: true, opacity: 0.85 })
  private signature = ''

  constructor() {
    const line = new THREE.Line(this.geometry, this.material)
    line.frustumCulled = false
    this.group.add(line)
  }

  sync(points: Point[]): void {
    const last = points.at(-1)
    const signature = `${points.length}|${last?.x}|${last?.y}`
    if (signature === this.signature) return
    this.signature = signature
    this.geometry.setFromPoints(points.map(({ x, y }) => new THREE.Vector3(x, HEIGHT, y)))
  }

  dispose(): void {
    this.geometry.dispose()
    this.material.dispose()
  }
}
