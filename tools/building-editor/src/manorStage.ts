import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { Manor } from '../../../src/game/manor'
import { ShutDoors } from '../../../src/game/shutDoors'
import type { Building } from '../../../src/shared/building/building'

// From the side of the default view, so that the shadows fall where they can be seen.
const SUN_OFFSET = new THREE.Vector3(-7, 9, 4).normalize()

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
  private built: Building | null = null
  private shutRoom: string | null = null
  private readonly doors = new ShutDoors(0xff4d4d)
  private furnitureAlpha = 1
  private faded: THREE.Material[] = []
  private readonly observer: ResizeObserver
  private readonly sun = new THREE.DirectionalLight(0xfff1d6, 1.6)

  constructor(
    private readonly element: HTMLElement,
    private readonly options: StageOptions,
  ) {
    element.appendChild(this.renderer.domElement)
    this.scene.add(this.doors.group)
    this.scene.background = new THREE.Color(0x0d0b14)
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFShadowMap
    this.sun.castShadow = true
    this.sun.shadow.mapSize.set(4096, 4096)
    this.sun.shadow.bias = -0.0004
    this.sun.shadow.normalBias = 0.03
    this.scene.add(new THREE.AmbientLight(0xffffff, 1.1), this.sun, this.sun.target)
    this.controls = new OrbitControls(this.camera, this.renderer.domElement)
    this.controls.maxPolarAngle = Math.PI / 2.1
    this.controls.zoomToCursor = true
    this.controls.zoomSpeed = 3
    this.controls.minDistance = 1
    // Panning along the ground: a target lifted off the floor would stop the zoom short of it.
    this.controls.screenSpacePanning = false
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
    this.manor = new Manor(built)
    this.manor.light(null, 0)
    this.scene.add(this.manor.group)
    this.applyFurnitureAlpha()
    this.built = built
    this.coverWithShadows(built)
    this.doors.sync(built, this.shutRoom)
    const key = `${built.id}:${built.width}x${built.height}`
    if (key === this.framed) return
    this.framed = key
    this.frame(built)
  }

  setFurnitureAlpha(alpha: number): void {
    this.furnitureAlpha = alpha
    this.applyFurnitureAlpha()
  }

  shut(room: string | null): void {
    this.shutRoom = room
    if (this.built) this.doors.sync(this.built, room)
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
    this.doors.dispose()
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

  // The shadow camera has to hold the whole building, whatever its size.
  private coverWithShadows({ width, height }: Building): void {
    const radius = Math.hypot(width, height) / 2
    this.sun.target.position.set(width / 2, 0, height / 2)
    this.sun.position
      .copy(SUN_OFFSET)
      .multiplyScalar(radius * 2)
      .add(this.sun.target.position)
    Object.assign(this.sun.shadow.camera, { left: -radius, right: radius, top: radius, bottom: -radius, near: 0.5, far: radius * 4 })
    this.sun.shadow.camera.updateProjectionMatrix()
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
