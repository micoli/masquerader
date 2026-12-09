import * as THREE from 'three'

const texture = (() => {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const ctx = canvas.getContext('2d')!
  const gradient = ctx.createRadialGradient(32, 32, 4, 32, 32, 32)
  gradient.addColorStop(0, 'rgba(0,0,0,1)')
  gradient.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 64, 64)
  return new THREE.CanvasTexture(canvas)
})()

const geometries = new Map<number, THREE.PlaneGeometry>()
const materials = new Map<number, THREE.MeshBasicMaterial>()

// A soft dark disc lying on the floor, shared between everything casting one.
export const createBlobShadow = (radius: number, opacity: number): THREE.Mesh => {
  const geometry = geometries.get(radius) ?? new THREE.PlaneGeometry(radius * 2, radius * 2).rotateX(-Math.PI / 2)
  const material =
    materials.get(opacity) ?? new THREE.MeshBasicMaterial({ map: texture, transparent: true, opacity, depthWrite: false })
  geometries.set(radius, geometry)
  materials.set(opacity, material)
  const mesh = new THREE.Mesh(geometry, material)
  mesh.renderOrder = -1
  return mesh
}
