import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { props, type Prop } from '../shared/building/decor'
import { createBlobShadow } from './blobShadow'
import type { Point } from '../shared/core/types'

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
  const scene = loader.loadAsync(`${import.meta.env.BASE_URL}models/props/${model}.glb`).then((gltf) => gltf.scene)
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
  private readonly items: { spot: Prop; seen: boolean; parts: Part[] }[]

  constructor(private readonly shadow: number) {
    this.items = props().map((spot) => ({ spot, seen: true, parts: [] }))
    this.items.forEach((item) => void this.place(item))
  }

  light(isSeen: (point: Point) => boolean): void {
    this.items.forEach((item) => {
      item.seen = isSeen(item.spot)
      this.paint(item)
    })
  }

  private async place(item: (typeof this.items)[number]): Promise<void> {
    const { model, x, y, turn, lift } = item.spot
    const object = (await load(model)).clone()
    object.position.set(x, lift, y)
    object.rotation.y = (turn * Math.PI) / 2
    object.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return
      child.castShadow = true
      child.receiveShadow = true
      const lit = child.material as THREE.Material
      item.parts.push({ mesh: child, lit, dim: dim(lit, this.shadow) })
    })
    const contact = CONTACT_SHADOWS[model]
    if (contact) {
      const blob = createBlobShadow(contact.radius, contact.opacity)
      blob.position.set(x, 0.02, y)
      item.parts.push({ mesh: blob, lit: blob.material as THREE.Material, dim: hidden })
      this.group.add(blob)
    }
    this.paint(item)
    this.group.add(object)
  }

  private paint({ seen, parts }: (typeof this.items)[number]): void {
    parts.forEach(({ mesh, lit, dim }) => (mesh.material = seen ? lit : dim))
  }
}
