import * as THREE from 'three'
import type { Building } from '../shared/building/building'
import { doorsOf } from '../shared/building/doors'

const HEIGHT = 0.85

export class ShutDoors {
  readonly group = new THREE.Group()
  private readonly geometry = new THREE.BoxGeometry(0.96, HEIGHT, 0.96)
  private readonly material: THREE.MeshStandardMaterial
  private built: Building | null = null
  private room: string | null = null
  private melted = 0

  constructor(color = 0x4a2c1a) {
    this.material = new THREE.MeshStandardMaterial({ color, roughness: 0.7 })
  }

  sync(building: Building, room: string | null, melted: number[] = []): void {
    if (building === this.built && room === this.room && melted.length === this.melted) return
    this.melted = melted.length
    this.built = building
    this.room = room
    this.group.clear()
    if (!room) return
    doorsOf(room, building).forEach(({ x, y }) => {
      if (melted.includes(y * building.width + x)) return
      const panel = new THREE.Mesh(this.geometry, this.material)
      panel.position.set(x + 0.5, HEIGHT / 2, y + 0.5)
      panel.castShadow = true
      this.group.add(panel)
    })
  }

  dispose(): void {
    this.geometry.dispose()
    this.material.dispose()
  }
}
