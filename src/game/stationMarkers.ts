import * as THREE from 'three'
import type { Point } from '../shared/core/types'
import { createNameTag, disposeNameTag } from './nameTag'

const geometry = new THREE.OctahedronGeometry(0.25)
const edges = new THREE.EdgesGeometry(geometry)
const edgeMaterial = new THREE.LineBasicMaterial({ color: 0x1f1400 })
const HEIGHT = 1.4
const BOB = 0.12
const LABEL_HEIGHT = 0.5

export interface Marked extends Point {
  label?: string
}

interface Label {
  text: string
  tag: THREE.Sprite
}

export class StationMarkers {
  readonly group = new THREE.Group()
  private readonly material: THREE.MeshBasicMaterial
  private readonly css: string
  private readonly labels = new Map<THREE.Object3D, Label>()

  constructor(
    color: number,
    private readonly lift = 0,
    private readonly scale = 1,
  ) {
    this.material = new THREE.MeshBasicMaterial({ color })
    this.css = `#${color.toString(16).padStart(6, '0')}`
  }

  sync(points: Marked[], time: number): void {
    while (this.group.children.length < points.length) this.group.add(this.createMarker())
    this.group.children.forEach((marker, i) => {
      const point = points[i]
      marker.visible = !!point
      this.label(marker, point?.label)
      if (!point) return
      marker.position.set(point.x, HEIGHT + this.lift + Math.sin(time / 300) * BOB, point.y)
      marker.scale.setScalar(this.scale)
      marker.rotation.y = time / 600
    })
  }

  dispose(): void {
    this.material.dispose()
    this.labels.forEach(({ tag }) => disposeNameTag(tag))
    this.labels.clear()
  }

  private createMarker(): THREE.Mesh {
    const marker = new THREE.Mesh(geometry, this.material)
    marker.add(new THREE.LineSegments(edges, edgeMaterial))
    return marker
  }

  private label(marker: THREE.Object3D, text?: string): void {
    const current = this.labels.get(marker)
    if (current?.text === text) return
    if (current) {
      marker.remove(current.tag)
      disposeNameTag(current.tag)
      this.labels.delete(marker)
    }
    if (!text) return
    const tag = createNameTag(text, this.css)
    tag.position.y = LABEL_HEIGHT
    marker.add(tag)
    this.labels.set(marker, { text, tag })
  }
}
