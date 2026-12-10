import * as THREE from 'three'
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { traceAsset } from '../monitoring/assets'

const loader = new GLTFLoader()
const cache = new Map<string, Promise<GLTF>>()

const load = (character: string) => {
  const cached = cache.get(character)
  if (cached) return cached
  const model = traceAsset(character, () => loader.loadAsync(`${import.meta.env.BASE_URL}models/${character}.glb`))
  cache.set(character, model)
  return model
}

export const loadCharacter = async (character: string) => {
  const { scene, animations } = await load(character)
  return { model: clone(scene), animations }
}
