import * as THREE from 'three'
import { loadAccessory } from './characters'

const SIZE = 128
const MARGIN = 1.25

let renderer: THREE.WebGLRenderer | null = null
const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(30, 1, 0.01, 20)
const sun = new THREE.DirectionalLight(0xfff1d6, 1.6)
sun.position.set(2, 4, 3)
scene.add(new THREE.HemisphereLight(0xffffff, 0x443355, 1.4), sun)

const thumbnails = new Map<string, Promise<string>>()
// One render at a time, since they share the renderer and the scene.
let queue: Promise<unknown> = Promise.resolve()

const shared = () => {
  renderer ??= new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
  renderer.setSize(SIZE, SIZE, false)
  return renderer
}

const frame = (object: THREE.Object3D) => {
  const box = new THREE.Box3().setFromObject(object)
  const centre = box.getCenter(new THREE.Vector3())
  const radius = box.getBoundingSphere(new THREE.Sphere()).radius
  const distance = (radius * MARGIN) / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2))
  const direction = new THREE.Vector3(0.45, 0.25, 1).normalize()
  camera.position.copy(centre).addScaledVector(direction, distance)
  camera.near = distance / 10
  camera.far = distance * 10
  camera.updateProjectionMatrix()
  camera.lookAt(centre)
}

const render = async (accessory: string, colour: string, tint: string) => {
  const model = await loadAccessory(accessory)
  const own: THREE.Material[] = [
    new THREE.MeshStandardMaterial({ color: colour, emissive: colour, emissiveIntensity: 0.25 }),
    new THREE.MeshStandardMaterial({ color: tint, side: THREE.DoubleSide }),
  ]
  model.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return
    if (object.name === 'colour') object.material = own[0]
    if (object.name === 'tint') object.material = own[1]
  })
  scene.add(model)
  frame(model)
  const target = shared()
  target.render(scene, camera)
  const url = target.domElement.toDataURL('image/png')
  scene.remove(model)
  own.forEach((material) => material.dispose())
  return url
}

// A picture of one accessory alone, in the wearer's colour and second tint, drawn once and kept.
export const accessoryThumbnail = (accessory: string, colour: string, tint: string): Promise<string> => {
  const key = `${accessory}|${colour}|${tint}`
  const cached = thumbnails.get(key)
  if (cached) return cached
  const drawn = queue.then(() => render(accessory, colour, tint))
  queue = drawn.catch(() => undefined)
  thumbnails.set(key, drawn)
  return drawn
}
