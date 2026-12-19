import * as THREE from 'three'
import type { MonsterKind, MonsterView } from '../shared/monsters/monsters'

const LOOKS: Record<MonsterKind, { color: number; geometry: () => THREE.BufferGeometry; lift: number }> = {
  prowler: { color: 0x2d1b4e, geometry: () => new THREE.ConeGeometry(0.4, 1.7, 7), lift: 0.85 },
  madness: { color: 0x7b3fe4, geometry: () => new THREE.IcosahedronGeometry(0.55, 0), lift: 1.1 },
  tentacle: { color: 0x1f5f4a, geometry: () => new THREE.CylinderGeometry(0.12, 0.35, 1.8, 6), lift: 0.9 },
  mimic: { color: 0x888888, geometry: () => new THREE.CapsuleGeometry(0.3, 0.8, 4, 8), lift: 0.7 },
}

// Placeholder shapes until the monsters have their own models.
export class MonsterMeshes {
  readonly group = new THREE.Group()
  private readonly meshes = new Map<string, THREE.Mesh>()

  sync(monsters: MonsterView[], seconds: number): void {
    const ids = new Set(monsters.map(({ id }) => id))
    this.meshes.forEach((mesh, id) => {
      if (ids.has(id)) return
      this.group.remove(mesh)
      mesh.geometry.dispose()
      this.meshes.delete(id)
    })
    monsters.forEach((monster) => {
      const look = LOOKS[monster.kind]
      let mesh = this.meshes.get(monster.id)
      if (!mesh) {
        mesh = new THREE.Mesh(
          look.geometry(),
          new THREE.MeshStandardMaterial({ color: look.color, emissive: look.color, emissiveIntensity: 0.4 }),
        )
        mesh.castShadow = true
        this.meshes.set(monster.id, mesh)
        this.group.add(mesh)
      }
      const bob = monster.kind === 'madness' ? Math.sin(seconds * 2 + monster.x) * 0.15 : 0
      mesh.position.set(monster.x, look.lift + bob, monster.y)
      mesh.rotation.y = -monster.angle
    })
  }

  dispose(): void {
    this.meshes.forEach((mesh) => {
      mesh.geometry.dispose()
      ;(mesh.material as THREE.Material).dispose()
    })
    this.meshes.clear()
  }
}
