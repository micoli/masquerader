import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { Manor } from '../../../src/game/manor'
import { withBuilding, type Building } from '../../../src/shared/building/building'

interface StageOptions {
  // Editing keeps the left button for the tools, so the camera uses the others.
  editing: boolean
}

// A lit 3D scene showing a building the way the game draws it, with an orbiting camera.
export class ManorStage {
  readonly scene = new THREE.Scene()
  readonly camera = new THREE.PerspectiveCamera(40, 1, 0.1, 300)
  readonly renderer = new THREE.WebGLRenderer({ antialias: true })
  readonly controls: OrbitControls
  private manor: Manor | null = null
  private framed = ''
  private furnitureAlpha = 1
  private faded: THREE.Material[] = []
  private readonly observer: ResizeObserver

  constructor(
    private readonly element: HTMLElement,
    private readonly options: StageOptions,
  ) {
    element.appendChild(this.renderer.domElement)
    this.scene.background = new THREE.Color(0x0d0b14)
    const sun = new THREE.DirectionalLight(0xfff1d6, 1.6)
    sun.position.set(4, 10, 7)
    this.scene.add(new THREE.AmbientLight(0xffffff, 1.1), sun)
    this.controls = new OrbitControls(this.camera, this.renderer.domElement)
    this.controls.maxPolarAngle = Math.PI / 2.1
    if (options.editing) {
      this.controls.mouseButtons = { LEFT: null, MIDDLE: THREE.MOUSE.PAN, RIGHT: THREE.MOUSE.ROTATE }
    }
    this.observer = new ResizeObserver(() => this.resize())
    this.observer.observe(element)
    this.resize()
    this.renderer.setAnimationLoop((time) => {
      this.controls.update()
      this.manor?.animate(time / 1000)
      this.renderer.render(this.scene, this.camera)
    })
  }

  show(built: Building): void {
    if (this.manor) {
      this.scene.remove(this.manor.group)
      this.manor.dispose()
    }
    this.manor = withBuilding(built, () => new Manor())
    this.manor.light(null, 0)
    this.scene.add(this.manor.group)
    this.applyFurnitureAlpha()
    const key = `${built.id}:${built.width}x${built.height}`
    if (key === this.framed) return
    this.framed = key
    this.frame(built)
  }

  setFurnitureAlpha(alpha: number): void {
    this.furnitureAlpha = alpha
    this.applyFurnitureAlpha()
  }

  // Ground point under a screen position, as map coordinates.
  groundAt(clientX: number, clientY: number): { x: number; y: number } | null {
    const box = this.renderer.domElement.getBoundingClientRect()
    const pointer = new THREE.Vector2(((clientX - box.left) / box.width) * 2 - 1, -((clientY - box.top) / box.height) * 2 + 1)
    const raycaster = new THREE.Raycaster()
    raycaster.setFromCamera(pointer, this.camera)
    const point = new THREE.Vector3()
    const hit = raycaster.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), point)
    return hit ? { x: point.x, y: point.z } : null
  }

  dispose(): void {
    this.observer.disconnect()
    this.renderer.setAnimationLoop(null)
    this.controls.dispose()
    this.faded.forEach((material) => material.dispose())
    this.manor?.dispose()
    this.renderer.dispose()
    this.renderer.domElement.remove()
  }

  // Props share cached materials, so they fade through per-mesh copies.
  private applyFurnitureAlpha(): void {
    this.faded.forEach((material) => material.dispose())
    this.faded = []
    this.manor?.group.traverse((object) => {
      if (!(object instanceof THREE.Mesh) || object instanceof THREE.InstancedMesh) return
      const original = (object.userData.original ??= object.material) as THREE.Material | THREE.Material[]
      if (this.furnitureAlpha === 1) {
        object.material = original
        return
      }
      const copies = [original].flat().map((material) => {
        const copy = material.clone()
        copy.transparent = true
        copy.opacity = this.furnitureAlpha
        copy.depthWrite = false
        this.faded.push(copy)
        return copy
      })
      object.material = Array.isArray(original) ? copies : copies[0]!
    })
  }

  private frame({ width, height }: Building): void {
    const centre = new THREE.Vector3(width / 2, 0, height / 2)
    const distance = Math.max(width, height) * (this.options.editing ? 0.95 : 1.1)
    const lift = this.options.editing ? 1 : 0.8
    this.camera.position.set(centre.x + distance * 0.35, distance * lift, centre.z + distance * 0.55)
    this.controls.target.copy(centre)
  }

  private resize(): void {
    const { clientWidth, clientHeight } = this.element
    if (!clientWidth || !clientHeight) return
    this.renderer.setSize(clientWidth, clientHeight)
    this.camera.aspect = clientWidth / clientHeight
    this.camera.updateProjectionMatrix()
  }
}
