import * as THREE from 'three'
import type { Point } from '../shared/types'

const geometry = new THREE.OctahedronGeometry(0.25)
const HEIGHT = 1.4
const BOB = 0.12

export class StationMarkers {
  readonly group = new THREE.Group()
  private readonly material: THREE.MeshBasicMaterial

  constructor(color: number) {
    this.material = new THREE.MeshBasicMaterial({ color })
  }

  sync(points: Point[], time: number): void {
    while (this.group.children.length < points.length) this.group.add(new THREE.Mesh(geometry, this.material))
    this.group.children.forEach((marker, i) => {
      const point = points[i]
      marker.visible = !!point
      if (!point) return
      marker.position.set(point.x, HEIGHT + Math.sin(time / 300) * BOB, point.y)
      marker.rotation.y = time / 600
    })
  }

  dispose(): void {
    this.material.dispose()
  }
}
