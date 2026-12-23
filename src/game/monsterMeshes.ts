import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { traceAsset } from '../monitoring/assets'
import type { MonsterView } from '../shared/monsters/monsters'

const loader = new GLTFLoader()
const models = new Map<string, Promise<THREE.Group>>()

const load = (kind: string) => {
  const cached = models.get(kind)
  if (cached) return cached
  const scene = traceAsset(kind, () => loader.loadAsync(`${import.meta.env.BASE_URL}models/monsters/${kind}.glb`)).then(
    (gltf) => gltf.scene,
  )
  models.set(kind, scene)
  return scene
}

export class MonsterMeshes {
  readonly group = new THREE.Group()
  private readonly figures = new Map<string, THREE.Group>()

  sync(monsters: MonsterView[], seconds: number): void {
    const ids = new Set(monsters.map(({ id }) => id))
    this.figures.forEach((figure, id) => {
      if (ids.has(id)) return
      this.group.remove(figure)
      this.figures.delete(id)
    })
    monsters.forEach((monster) => {
      let figure = this.figures.get(monster.id)
      if (!figure) {
        figure = new THREE.Group()
        this.figures.set(monster.id, figure)
        this.group.add(figure)
        const held = figure
        load(monster.kind).then((scene) => held.add(scene.clone()))
      }
      const bob = monster.kind === 'madness' ? Math.sin(seconds * 2 + monster.x) * 0.15 : 0
      // Only the top of a lurker shows while it rattles the grate it is about to leave by.
      const shake = monster.rattling ? Math.sin(seconds * 40) * 0.08 : 0
      figure.position.set(monster.x + shake, monster.rattling ? -0.4 : bob, monster.y)
      figure.rotation.y = -monster.angle
    })
  }

  dispose(): void {
    this.figures.clear()
    this.group.clear()
  }
}
