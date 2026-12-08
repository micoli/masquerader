import * as THREE from 'three'
import { VENTS } from '../shared/vents'

export const createVentGrates = (): THREE.Group => {
  const group = new THREE.Group()
  const frame = new THREE.BoxGeometry(0.9, 0.04, 0.9)
  const slat = new THREE.BoxGeometry(0.75, 0.05, 0.08)
  const frameMaterial = new THREE.MeshStandardMaterial({ color: 0x55555f })
  const slatMaterial = new THREE.MeshStandardMaterial({ color: 0x14141a })
  VENTS.forEach(({ x, y }) => {
    const grate = new THREE.Group()
    grate.add(new THREE.Mesh(frame, frameMaterial))
    ;[-0.24, 0, 0.24].forEach((offset) => {
      const mesh = new THREE.Mesh(slat, slatMaterial)
      mesh.position.set(0, 0.02, offset)
      grate.add(mesh)
    })
    grate.position.set(x, 0.02, y)
    group.add(grate)
  })
  return group
}
