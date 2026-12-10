import * as THREE from 'three'
import type { Outfit } from '../shared/core/outfit'
import { loadFigure } from './figure'

const TURN_SPEED = 0.6
const DRAG_RADIANS_PER_PIXEL = 0.012
const RESUME_SECONDS = 2

// A figure turning slowly on its own canvas, to try an outfit on; dragging turns it by hand.
export class OutfitStage {
  private readonly renderer: THREE.WebGLRenderer
  private readonly scene = new THREE.Scene()
  private readonly camera = new THREE.PerspectiveCamera(30, 1, 0.1, 20)
  private readonly timer = new THREE.Timer()
  private readonly turntable = new THREE.Group()
  private material: THREE.MeshStandardMaterial | null = null
  private skins: THREE.Material[] = []
  private mixer: THREE.AnimationMixer | null = null
  private request = 0
  private dragX: number | null = null
  // Seconds before the figure turns on its own again after being turned by hand.
  private pause = 0
  private readonly listeners = new AbortController()

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
    this.renderer.setPixelRatio(devicePixelRatio)
    this.camera.position.set(0, 1.1, 4.2)
    this.camera.lookAt(0, 0.9, 0)
    const sun = new THREE.DirectionalLight(0xfff1d6, 1.6)
    sun.position.set(2, 4, 3)
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x443355, 1.4), sun, this.turntable)
    this.renderer.setAnimationLoop((time) => this.render(time))
    this.listenToDrags(canvas)
  }

  async show(outfit: Outfit, color: string): Promise<void> {
    const request = ++this.request
    const material = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.25 })
    const { model, animations, skins } = await loadFigure(outfit, material)
    if (request !== this.request) return this.release(material, skins)
    this.clear()
    this.material = material
    this.skins = skins
    this.turntable.add(model)
    this.mixer = new THREE.AnimationMixer(model)
    const idle = animations.find((clip) => clip.name === 'idle')
    if (idle) this.mixer.clipAction(idle).play()
  }

  dispose(): void {
    this.request++
    this.listeners.abort()
    this.renderer.setAnimationLoop(null)
    this.clear()
    this.renderer.dispose()
  }

  private listenToDrags(canvas: HTMLCanvasElement): void {
    const { signal } = this.listeners
    const release = (event: PointerEvent) => {
      if (this.dragX === null) return
      canvas.releasePointerCapture(event.pointerId)
      canvas.classList.remove('dragging')
      this.dragX = null
      this.pause = RESUME_SECONDS
    }
    canvas.addEventListener(
      'pointerdown',
      (event) => {
        canvas.setPointerCapture(event.pointerId)
        canvas.classList.add('dragging')
        this.dragX = event.clientX
      },
      { signal },
    )
    canvas.addEventListener(
      'pointermove',
      (event) => {
        if (this.dragX === null) return
        this.turntable.rotation.y += (event.clientX - this.dragX) * DRAG_RADIANS_PER_PIXEL
        this.dragX = event.clientX
      },
      { signal },
    )
    canvas.addEventListener('pointerup', release, { signal })
    canvas.addEventListener('pointercancel', release, { signal })
  }

  private clear(): void {
    this.turntable.clear()
    this.mixer = null
    if (this.material) this.release(this.material, this.skins)
    this.material = null
    this.skins = []
  }

  private release(material: THREE.Material, skins: THREE.Material[]): void {
    material.dispose()
    skins.forEach((skin) => skin.dispose())
  }

  private render(time: number): void {
    this.timer.update(time)
    const dt = this.timer.getDelta()
    this.fit()
    this.pause = Math.max(0, this.pause - dt)
    if (this.dragX === null && this.pause === 0) this.turntable.rotation.y += dt * TURN_SPEED
    this.mixer?.update(dt)
    this.renderer.render(this.scene, this.camera)
  }

  private fit(): void {
    const canvas = this.renderer.domElement
    const { clientWidth: width, clientHeight: height } = canvas
    if (canvas.width === Math.floor(width * devicePixelRatio) && canvas.height === Math.floor(height * devicePixelRatio)) return
    this.renderer.setSize(width, height, false)
    this.camera.aspect = width / height
    this.camera.updateProjectionMatrix()
  }
}
