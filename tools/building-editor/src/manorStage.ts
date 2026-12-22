import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { CAMERA_OFFSET, viewSizeAt } from '../../../src/game/gameView'
import { Manor } from '../../../src/game/manor'
import { ShutDoors } from '../../../src/game/shutDoors'
import type { Building } from '../../../src/shared/building/building'
import { PreviewAvatar } from './previewAvatar'

// From the side of the default view, so that the shadows fall where they can be seen.
const SUN_OFFSET = new THREE.Vector3(-7, 9, 4).normalize()

interface StageOptions {
  // Editing keeps the left button for the tools, so the camera uses the others.
  editing: boolean
}

// A lit 3D scene showing a building the way the game draws it, with an orbiting camera.
export class ManorStage {
  readonly scene = new THREE.Scene()
  private readonly freeCamera = new THREE.PerspectiveCamera(40, 1, 0.1, 300)
  private readonly gameCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100)
  readonly renderer = new THREE.WebGLRenderer({ antialias: true })
  private readonly freeControls: OrbitControls
  private inGame = false
  private avatar: PreviewAvatar | null = null
  private readonly focus = new THREE.Vector3()
  private lastTime = 0
  private entryPending = false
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
    this.freeControls = new OrbitControls(this.freeCamera, this.renderer.domElement)
    this.freeControls.maxPolarAngle = Math.PI / 2.1
    this.freeControls.zoomToCursor = true
    this.freeControls.zoomSpeed = 3
    this.freeControls.minDistance = 1
    // Panning along the ground: a target lifted off the floor would stop the zoom short of it.
    this.freeControls.screenSpacePanning = false
    if (options.editing) {
      this.freeControls.mouseButtons = { LEFT: null, MIDDLE: THREE.MOUSE.PAN, RIGHT: THREE.MOUSE.ROTATE }
    }
    this.observer = new ResizeObserver(() => this.resize())
    this.observer.observe(element)
    this.resize()
    this.renderer.setAnimationLoop((time) => {
      const dt = Math.min(0.05, (time - this.lastTime) / 1000)
      this.lastTime = time
      if (this.inGame) this.followAvatar(dt)
      else this.freeControls.update()
      this.manor?.animate(time / 1000, time / 1000)
      this.renderer.render(this.scene, this.camera)
    })
  }

  get camera(): THREE.Camera {
    return this.inGame ? this.gameCamera : this.freeCamera
  }

  // The game's isometric view following a keyboard-driven avatar, or the free orbiting camera.
  setInGame(inGame: boolean): void {
    if (inGame === this.inGame) return
    this.inGame = inGame
    this.freeControls.enabled = !inGame
    if (inGame) this.enterGame()
    else this.leaveGame()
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
    if (this.avatar?.isStuckIn(built)) this.avatar.respawn(built)
    this.doors.sync(built, this.shutRoom)
    const key = `${built.id}:${built.width}x${built.height}`
    if (key === this.framed) return
    this.framed = key
    this.frame(built)
    if (this.inGame && this.entryPending) this.enterGame()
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
    this.freeControls.dispose()
    this.avatar?.dispose()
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

  private frame(built: Building): void {
    const { width, height } = built
    const centre = new THREE.Vector3(width / 2, 0, height / 2)
    const distance = Math.max(width, height) * (this.options.editing ? 0.95 : 1.1)
    const lift = this.options.editing ? 1 : 0.8
    this.freeCamera.position.set(centre.x + distance * 0.35, distance * lift, centre.z + distance * 0.55)
    this.freeControls.target.copy(centre)
    this.avatar?.respawn(built)
  }

  // Both views show the same ground point at the same scale, so switching does not move the picture.
  private enterGame(): void {
    if (!this.built) {
      this.avatar ??= new PreviewAvatar()
      this.scene.add(this.avatar.group)
      this.entryPending = true
      return
    }
    this.entryPending = false
    const target = this.freeControls.target
    const fresh = !this.avatar
    this.avatar ??= new PreviewAvatar()
    this.scene.add(this.avatar.group)
    if (fresh) this.avatar.respawn(this.built)
    if (!this.avatar.isStuckAt(this.built, target.x, target.z)) this.avatar.placeAt(target.x, target.z)
    this.focus.set(this.avatar.position.x, 0, this.avatar.position.y)
    const visibleHeight = 2 * this.freeCamera.position.distanceTo(target) * Math.tan(THREE.MathUtils.degToRad(this.freeCamera.fov / 2))
    this.gameCamera.zoom = this.gameViewHeight() / visibleHeight
    this.gameCamera.updateProjectionMatrix()
  }

  private leaveGame(): void {
    if (!this.avatar) return
    this.scene.remove(this.avatar.group)
    const distance = this.gameViewHeight() / this.gameCamera.zoom / (2 * Math.tan(THREE.MathUtils.degToRad(this.freeCamera.fov / 2)))
    this.freeControls.target.copy(this.focus)
    this.freeCamera.position.copy(this.focus).add(CAMERA_OFFSET.clone().setLength(distance))
    this.freeControls.update()
  }

  private gameViewHeight(): number {
    return this.gameCamera.top - this.gameCamera.bottom
  }

  private followAvatar(dt: number): void {
    if (!this.avatar || !this.built) return
    this.avatar.update(dt, this.built, this.shutRoom)
    const { x, y } = this.avatar.position
    this.focus.lerp(new THREE.Vector3(x, 0, y), Math.min(1, dt * 10))
    this.gameCamera.position.copy(this.focus).add(CAMERA_OFFSET)
    this.gameCamera.lookAt(this.focus)
  }

  private resize(): void {
    const { clientWidth, clientHeight } = this.element
    if (!clientWidth || !clientHeight) return
    this.renderer.setSize(clientWidth, clientHeight)
    const aspect = clientWidth / clientHeight
    this.freeCamera.aspect = aspect
    this.freeCamera.updateProjectionMatrix()
    const size = viewSizeAt(aspect)
    Object.assign(this.gameCamera, { left: (-size * aspect) / 2, right: (size * aspect) / 2, top: size / 2, bottom: -size / 2 })
    this.gameCamera.updateProjectionMatrix()
  }
}
