import * as THREE from 'three'

// Placed in model space, over the eyes of the mini characters.
const HEIGHT = 0.645
const DEPTH = 0.142

const band = new THREE.BoxGeometry(0.23, 0.085, 0.02)
const eye = new THREE.BoxGeometry(0.045, 0.03, 0.01)
const eyeMaterial = new THREE.MeshBasicMaterial({ color: 0x101014 })

export const createMask = (material: THREE.Material): THREE.Group => {
  const mask = new THREE.Group()
  const eyes = [-0.05, 0.05].map((x) => {
    const mesh = new THREE.Mesh(eye, eyeMaterial)
    mesh.position.set(x, 0, 0.012)
    return mesh
  })
  mask.add(new THREE.Mesh(band, material), ...eyes)
  mask.position.set(0, HEIGHT, DEPTH)
  return mask
}
