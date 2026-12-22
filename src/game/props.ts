import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { traceAsset } from '../monitoring/assets'
import type { Prop } from '../shared/building/decor'
import { angleOf } from '../shared/building/furnish'
import type { Point } from '../shared/core/types'
import { createBlobShadow } from './blobShadow'
import { type Motion, motionsOf } from './propMotion'

interface Part {
  mesh: THREE.Mesh
  lit: THREE.Material
  dim: THREE.Material
}

// Furniture that gets a soft contact shadow on the floor, whatever the sun does.
const CONTACT_SHADOWS: Record<string, { radius: number; opacity: number }> = {
  chair: { radius: 0.5, opacity: 0.5 },
}
const hidden = new THREE.MeshBasicMaterial({ visible: false })

const loader = new GLTFLoader()
const cache = new Map<string, Promise<THREE.Group>>()
const dimmed = new Map<THREE.Material, THREE.Material>()

const load = (model: string) => {
  const cached = cache.get(model)
  if (cached) return cached
  const scene = traceAsset(model, () => loader.loadAsync(`${import.meta.env.BASE_URL}models/props/${model}.glb`)).then((gltf) => gltf.scene)
  cache.set(model, scene)
  return scene
}

const dim = (material: THREE.Material, shadow: number) => {
  const cached = dimmed.get(material)
  if (cached) return cached
  const copy = material.clone() as THREE.MeshStandardMaterial
  copy.color.multiplyScalar(shadow)
  copy.emissive.multiplyScalar(shadow)
  dimmed.set(material, copy)
  return copy
}

export class Props {
  readonly group = new THREE.Group()
  private readonly items: { spot: Prop; seen: boolean; parts: Part[]; steam: THREE.Object3D[]; object?: THREE.Object3D }[]
  private readonly motions: Motion[] = []
  private readonly materials: THREE.Material[] = []

  constructor(
    private readonly shadow: number,
    props: Prop[],
  ) {
    this.items = props.map((spot) => ({ spot, seen: true, parts: [], steam: [] }))
    this.items.forEach((item) => void this.place(item))
  }

  light(isSeen: (point: Point) => boolean): void {
    this.items.forEach((item) => {
      const seen = isSeen(item.spot)
      if (seen === item.seen) return
      item.seen = seen
      this.paint(item)
    })
  }

  // Turns the prop of that model standing there.
  aim(model: string, { x, y }: Point, angle: number): void {
    const item = this.items.find(({ spot }) => spot.model === model && spot.x === x && spot.y === y)
    if (item?.object) item.object.rotation.y = angle
  }

  animate(time: number): void {
    this.motions.forEach((motion) => motion(time))
  }

  dispose(): void {
    this.materials.forEach((material) => material.dispose())
  }

  private async place(item: (typeof this.items)[number]): Promise<void> {
    const { model, x, y, turn, lift } = item.spot
    const object = (await load(model)).clone()
    object.position.set(x, lift, y)
    object.rotation.y = angleOf(turn)
    object.traverse((child) => {
      if (child.name.startsWith('steam')) item.steam.push(child)
      if (!(child instanceof THREE.Mesh)) return
      child.castShadow = true
      child.receiveShadow = true
      const lit = child.material as THREE.Material
      item.parts.push({ mesh: child, lit, dim: dim(lit, this.shadow) })
    })
    this.motions.push(...motionsOf(object, this.materials))
    const contact = CONTACT_SHADOWS[model]
    if (contact) {
      const blob = createBlobShadow(contact.radius, contact.opacity)
      blob.position.set(x, 0.02, y)
      item.parts.push({ mesh: blob, lit: blob.material as THREE.Material, dim: hidden })
      this.group.add(blob)
    }
    this.paint(item)
    item.object = object
    this.group.add(object)
  }

  private paint({ seen, parts, steam }: (typeof this.items)[number]): void {
    parts.forEach(({ mesh, lit, dim }) => (mesh.material = seen ? lit : dim))
    steam.forEach((node) => (node.visible = seen))
  }
}
