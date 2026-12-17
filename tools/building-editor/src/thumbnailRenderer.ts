import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

const SIZE = 96
const loader = new GLTFLoader()
const cache = new Map<string, Promise<string>>()
let renderer: THREE.WebGLRenderer | null = null
let queue: Promise<unknown> = Promise.resolve()

const sharedRenderer = () => {
  if (renderer) return renderer
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
  renderer.setSize(SIZE, SIZE)
  renderer.setPixelRatio(1)
  return renderer
}

const render = async (model: string): Promise<string> => {
  const gltf = await loader.loadAsync(`/models/props/${model}.glb`)
  const scene = new THREE.Scene()
  scene.add(new THREE.HemisphereLight(0xffffff, 0x556070, 1.6))
  const sun = new THREE.DirectionalLight(0xffffff, 2)
  sun.position.set(2, 4, 3)
  scene.add(sun)
  scene.add(gltf.scene)

  const box = new THREE.Box3().setFromObject(gltf.scene)
  const sphere = box.getBoundingSphere(new THREE.Sphere())
  const camera = new THREE.PerspectiveCamera(35, 1, 0.01, 100)
  const distance = sphere.radius / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2))
  camera.position.copy(sphere.center).addScaledVector(new THREE.Vector3(1, 0.8, 1).normalize(), distance)
  camera.lookAt(sphere.center)

  const gl = sharedRenderer()
  gl.render(scene, camera)
  const url = gl.domElement.toDataURL('image/png')
  gltf.scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return
    object.geometry.dispose()
    const materials: THREE.Material[] = Array.isArray(object.material) ? object.material : [object.material]
    materials.forEach((material) => material.dispose())
  })
  return url
}

// Renders one at a time on a shared WebGL context, and keeps the result for the session.
export const modelThumbnail = (model: string): Promise<string> => {
  const cached = cache.get(model)
  if (cached) return cached
  const thumbnail = queue.then(() => render(model))
  queue = thumbnail.catch(() => undefined)
  cache.set(model, thumbnail)
  thumbnail.catch(() => cache.delete(model))
  return thumbnail
}
