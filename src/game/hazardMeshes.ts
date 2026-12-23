import * as THREE from 'three'
import type { Point } from '../shared/core/types'

const FLOOR = 0.03

export class HazardMeshes {
  readonly group = new THREE.Group()
  private readonly disc = new THREE.CircleGeometry(0.5, 12).rotateX(-Math.PI / 2)
  private readonly ring = new THREE.TorusGeometry(0.6, 0.08, 6, 16).rotateX(-Math.PI / 2)
  private readonly shell = new THREE.SphereGeometry(0.5, 10, 8).scale(1, 1.4, 1)
  private readonly resin = new THREE.MeshBasicMaterial({ color: 0x8fbf3f, transparent: true, opacity: 0.45, depthWrite: false })
  private readonly acid = new THREE.MeshBasicMaterial({ color: 0x52ff7a })
  private readonly silk = new THREE.MeshStandardMaterial({ color: 0xd8e4dc, transparent: true, opacity: 0.6 })
  private shown = ''

  sync(resin: Point[], corroded: Point[], cocooned: Point[]): void {
    const key = JSON.stringify([resin, corroded, cocooned.map(({ x, y }) => ({ x, y }))])
    if (key === this.shown) return
    this.shown = key
    this.group.clear()
    resin.forEach((spot) => this.add(this.disc, this.resin, spot, FLOOR))
    corroded.forEach((spot) => this.add(this.ring, this.acid, spot, FLOOR * 2))
    cocooned.forEach((spot) => this.add(this.shell, this.silk, spot, 0.6))
  }

  dispose(): void {
    this.group.clear()
    for (const resource of [this.disc, this.ring, this.shell, this.resin, this.acid, this.silk]) resource.dispose()
  }

  private add(geometry: THREE.BufferGeometry, material: THREE.Material, { x, y }: Point, height: number): void {
    const mesh = new THREE.Mesh(geometry, material)
    mesh.position.set(x, height, y)
    this.group.add(mesh)
  }
}
