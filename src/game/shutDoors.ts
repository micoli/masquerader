import * as THREE from 'three'
import type { Building } from '../shared/building/building'
import { doorsOf } from '../shared/building/doors'

const HEIGHT = 0.85

export class ShutDoors {
  readonly group = new THREE.Group()
  private readonly geometry = new THREE.BoxGeometry(0.96, HEIGHT, 0.96)
  private readonly material = new THREE.MeshStandardMaterial({ color: 0x4a2c1a, roughness: 0.7 })
  private key = ''

  sync(building: Building, room: string | null): void {
    const key = `${building.id}|${room ?? ''}`
    if (key === this.key) return
    this.key = key
    this.group.clear()
    if (!room) return
    doorsOf(room, building).forEach(({ x, y }) => {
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
