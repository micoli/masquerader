import * as THREE from 'three'
import { outfitKey, type Outfit } from '../shared/core/outfit'
import { loadFigure } from './figure'

const SIZE = 128

const scene = new THREE.Scene()
const sun = new THREE.DirectionalLight(0xfff1d6, 1.6)
sun.position.set(1.5, 3, 4)
scene.add(new THREE.HemisphereLight(0xffffff, 0x443355, 1.4), sun)
const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 20)
camera.position.set(0, 1.25, 1.8)
camera.lookAt(0, 1.18, 0)

let renderer: THREE.WebGLRenderer | null = null
const cache = new Map<string, Promise<string>>()
// One figure on the stage at a time.
let queue: Promise<unknown> = Promise.resolve()

const render = async (outfit: Outfit, color: string): Promise<string> => {
  renderer ??= new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
  renderer.setSize(SIZE, SIZE, false)
  const material = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.25 })
  const { model, skins } = await loadFigure(outfit, material)
  scene.add(model)
  renderer.render(scene, camera)
  scene.remove(model)
  material.dispose()
  skins.forEach((skin) => skin.dispose())
  return renderer.domElement.toDataURL()
}

// A still head-and-shoulders picture of an outfit, drawn once for each outfit and colour.
export const portraitOf = (outfit: Outfit, color: string): Promise<string> => {
  const key = `${outfitKey(outfit)}|${color}`
  const cached = cache.get(key)
  if (cached) return cached
  const portrait = queue.then(() => render(outfit, color))
  queue = portrait.catch(() => undefined)
  cache.set(key, portrait)
  return portrait
}
