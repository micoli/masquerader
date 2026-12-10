import * as THREE from 'three'
import { TINTS, type Outfit } from '../shared/core/outfit'
import { loadAccessory, loadCharacter } from './characters'
import { tintedPalette } from './tint'

const SCALE = 1.6

// A dressed model whose materials are its own, so that one player can fade without the others.
export const loadFigure = async (outfit: Outfit, colour: THREE.Material) => {
  const [{ model, animations }, mask] = await Promise.all([loadCharacter(outfit.silhouette), loadAccessory(`mask-${outfit.mask}`)])
  const skins: THREE.Material[] = []
  const own = (material: THREE.Material) => {
    skins.push(material)
    return material
  }
  model.traverse((object) => {
    if (!(object instanceof THREE.SkinnedMesh)) return
    const material = (object.material as THREE.MeshStandardMaterial).clone()
    if (material.map) material.map = tintedPalette(material.map, outfit)
    object.material = own(material)
  })
  mask.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return
    if (object.name === 'colour') return void (object.material = colour)
    if (object.name === 'tint') return void (object.material = own(new THREE.MeshStandardMaterial({ color: TINTS[outfit.tints.second] })))
    object.material = own((object.material as THREE.Material).clone())
  })
  wear(model, mask, 'head')
  model.scale.setScalar(SCALE)
  return { model, animations, skins }
}

// Accessories are built in the space of the model, then follow the bone they hang from.
const wear = (model: THREE.Object3D, accessory: THREE.Object3D, bone: string) => {
  model.add(accessory)
  model.updateMatrixWorld(true)
  model.getObjectByName(bone)?.attach(accessory)
}
