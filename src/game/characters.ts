import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { traceAsset } from '../monitoring/assets'

const loader = new GLTFLoader()
const cache = new Map<string, Promise<GLTF>>()

const load = (path: string) => {
  const cached = cache.get(path)
  if (cached) return cached
  const model = traceAsset(path, () => loader.loadAsync(`${import.meta.env.BASE_URL}models/${path}.glb`))
  cache.set(path, model)
  return model
}

export const loadCharacter = async (character: string) => {
  const { scene, animations } = await load(character)
  return { model: clone(scene), animations }
}

export const loadAccessory = async (accessory: string) => (await load(`accessories/${accessory}`)).scene.clone()
