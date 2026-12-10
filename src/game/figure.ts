import * as THREE from 'three'
import type { Outfit } from '../shared/core/outfit'
import { loadCharacter } from './characters'
import { createMask } from './mask'
import { tintedPalette } from './tint'

const SCALE = 1.6

// A dressed model whose materials are its own, so that one player can fade without the others.
export const loadFigure = async (outfit: Outfit, colour: THREE.Material) => {
  const { model, animations } = await loadCharacter(outfit.silhouette)
  const mask = createMask(colour)
  model.add(mask)
  model.updateMatrixWorld(true)
  model.getObjectByName('head')?.attach(mask)
  model.scale.setScalar(SCALE)
  const skins: THREE.Material[] = []
  model.traverse((object) => {
    if (!(object instanceof THREE.SkinnedMesh)) return
    const material = (object.material as THREE.MeshStandardMaterial).clone()
    if (material.map) material.map = tintedPalette(material.map, outfit)
    object.material = material
    skins.push(material)
  })
  return { model, animations, skins }
}
