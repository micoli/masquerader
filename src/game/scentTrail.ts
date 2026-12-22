import * as THREE from 'three'
import type { Point } from '../shared/core/types'
import { TRAIL_POINTS } from '../shared/roles/powers'

const HEIGHT = 0.08
const RADIUS = 0.14

// The steps of a scented player, drawn on the floor for the perfumer.
export class ScentTrail {
  readonly group = new THREE.Group()
  private readonly geometry = new THREE.CircleGeometry(RADIUS, 12).rotateX(-Math.PI / 2)
  private readonly material = new THREE.MeshBasicMaterial({ color: 0xf0abfc, transparent: true, opacity: 0.85, depthWrite: false })
  private readonly steps = new THREE.InstancedMesh(this.geometry, this.material, TRAIL_POINTS)
  private signature = ''

  constructor() {
    this.steps.count = 0
    this.steps.frustumCulled = false
    this.group.add(this.steps)
  }

  sync(points: Point[]): void {
    const last = points.at(-1)
    const signature = `${points.length}|${last?.x}|${last?.y}`
    if (signature === this.signature) return
    this.signature = signature
    const matrix = new THREE.Matrix4()
    points.forEach(({ x, y }, index) => this.steps.setMatrixAt(index, matrix.makeTranslation(x, HEIGHT, y)))
    this.steps.count = points.length
    this.steps.instanceMatrix.needsUpdate = true
  }

  dispose(): void {
    this.steps.dispose()
    this.geometry.dispose()
    this.material.dispose()
  }
}
