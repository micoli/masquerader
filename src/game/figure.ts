import * as THREE from 'three'
import { type Outfit, TINTS } from '../shared/core/outfit'
import { loadAccessory, loadCharacter } from './characters'
import { HAIR_LIFT } from './silhouettes'
import { tintedPalette } from './tint'

const SCALE = 1.6

const optional = (prefix: string, id: string | null) => (id ? loadAccessory(`${prefix}-${id}`) : Promise.resolve(null))

// A dressed model whose materials are its own, so that one player can fade without the others.
export const loadFigure = async (outfit: Outfit, colour: THREE.Material) => {
  const [{ model, animations }, mask, hat, gloves, cape] = await Promise.all([
    loadCharacter(outfit.silhouette),
    optional('mask', outfit.mask),
    optional('hat', outfit.hat),
    optional('gloves', outfit.gloves),
    optional('cape', outfit.cape),
  ])
  const skins: THREE.Material[] = []
  const own = <M extends THREE.Material>(material: M) => {
    skins.push(material)
    return material
  }
  model.traverse((object) => {
    if (!(object instanceof THREE.SkinnedMesh)) return
    const material = (object.material as THREE.MeshStandardMaterial).clone()
    if (material.map) material.map = tintedPalette(material.map, outfit)
    object.material = own(material)
  })
  const tint = own(new THREE.MeshStandardMaterial({ color: TINTS[outfit.tints.second], side: THREE.DoubleSide }))
  const paint = (accessory: THREE.Object3D) =>
    accessory.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return
      if (object.name === 'colour') return void (object.material = colour)
      if (object.name === 'tint') return void (object.material = tint)
      object.material = own((object.material as THREE.Material).clone())
    })
  ;[mask, hat, gloves, cape].forEach((accessory) => accessory && paint(accessory))
  if (mask) wear(model, mask, 'head')
  if (hat) {
    hat.position.y = HAIR_LIFT[outfit.silhouette] ?? 0
    wear(model, hat, 'head')
  }
  if (gloves) {
    const right = gloves.clone()
    right.scale.x = -1
    wear(model, gloves, 'arm-left')
    wear(model, right, 'arm-right')
  }
  if (cape) wear(model, cape, 'torso')
  model.scale.setScalar(SCALE)
  return { model, animations, skins }
}

// Accessories are built in the space of the model, then follow the bone they hang from.
const wear = (model: THREE.Object3D, accessory: THREE.Object3D, bone: string) => {
  model.add(accessory)
  model.updateMatrixWorld(true)
  model.getObjectByName(bone)?.attach(accessory)
}
