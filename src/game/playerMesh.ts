import * as THREE from 'three'
import { type Outfit, sameOutfit } from '../shared/core/outfit'
import type { PlayerInfo, PlayerState, Point } from '../shared/core/types'
import { createBlobShadow } from './blobShadow'
import { loadFigure } from './figure'
import { heightInFrame } from './heightInFrame'
import { createNameTag, disposeNameTag, NAME_WORLD_HEIGHT } from './nameTag'

const NAME_HEIGHT = 1.65
const NAME_TOP = 0.85
const NAME_PER_DISTANCE = 0.075
const SMOOTHING = 15
const FADE_SECONDS = 0.15
const GHOST_LIFT = 0.35
const FALL_SECONDS = 0.35
const LYING_HEIGHT = 0.2
const GHOST_OPACITY = 0.4
const FRESH_SECONDS = 0.5

const BLOB_RADIUS = 0.5
const BLOB_OPACITY = 0.45

const scratch = new THREE.Vector3()
const discGeometry = new THREE.RingGeometry(0.32, 0.42, 24).rotateX(-Math.PI / 2)

export class PlayerMesh {
  readonly group = new THREE.Group()
  private readonly material: THREE.MeshStandardMaterial
  private mixer: THREE.AnimationMixer | null = null
  private actions: Record<string, THREE.AnimationAction> = {}
  private clip = 'idle'
  private skins: THREE.Material[] = []
  private ghost = false
  private glowing = false
  private disposed = false
  private lastShown = Number.NEGATIVE_INFINITY
  private readonly color: string
  private readonly outfit: Outfit
  private readonly nameTag: THREE.Sprite
  private readonly blob = createBlobShadow(BLOB_RADIUS, BLOB_OPACITY)

  constructor({ name, color, outfit }: PlayerInfo) {
    this.color = color
    this.outfit = outfit
    this.material = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.25 })
    const disc = new THREE.Mesh(discGeometry, this.material)
    disc.position.y = 0.02
    this.nameTag = createNameTag(name, color)
    this.nameTag.position.y = NAME_HEIGHT
    this.blob.position.y = 0.015
    this.group.add(this.blob, disc, this.nameTag)
    this.group.visible = false
    void this.dress(outfit)
  }

  wears({ color, outfit }: PlayerInfo): boolean {
    return color === this.color && sameOutfit(outfit, this.outfit)
  }

  // Whether this player was on screen a moment ago, so a body found now is a fresh death.
  wasJustShown(): boolean {
    return performance.now() - this.lastShown < FRESH_SECONDS * 1000
  }

  apply(state: PlayerState, dt: number): void {
    this.lastShown = performance.now()
    const target = scratch.set(state.x, 0, state.y)
    // A player coming into view must not slide from where they were last seen.
    if (!this.group.visible) this.group.position.copy(target)
    target.y = state.ghost ? GHOST_LIFT : 0
    this.group.position.lerp(target, Math.min(1, dt * SMOOTHING))
    this.haunt(state.ghost || state.vented)
    this.shine(!!state.glow)
    this.group.rotation.y = Math.atan2(Math.cos(state.angle), Math.sin(state.angle))
    this.group.visible = true
    const rest = state.performing ? 'interact-right' : 'idle'
    this.play(state.moving ? 'walk' : rest)
    this.mixer?.update(dt)
  }

  // A camera looking down would cut a name off the top of its picture, and blow up a close one.
  keepNameInFrame(view: THREE.PerspectiveCamera): void {
    const { x, z } = this.group.position
    this.nameTag.position.y = Math.min(NAME_HEIGHT, heightInFrame(view, x, z, NAME_TOP))
    const distance = Math.hypot(view.position.x - x, view.position.z - z)
    const { width, height } = this.nameTag.material.map!.image as HTMLCanvasElement
    const tall = Math.min(NAME_WORLD_HEIGHT, distance * NAME_PER_DISTANCE)
    this.nameTag.scale.set((tall * width) / height, tall, 1)
  }

  lie({ x, y }: Point, flat = false): void {
    this.nameTag.visible = false
    this.blob.visible = false
    this.group.position.set(x, 0, y)
    if (flat) this.fell()
    this.group.visible = true
  }

  fall(dt: number): void {
    const progress = Math.min(1, -this.group.rotation.x / (Math.PI / 2) + dt / FALL_SECONDS)
    this.group.rotation.x = (-Math.PI / 2) * progress
    this.group.position.y = LYING_HEIGHT * progress
  }

  private fell(): void {
    this.group.rotation.x = -Math.PI / 2
    this.group.position.y = LYING_HEIGHT
  }

  hide(): void {
    this.group.visible = false
  }

  dispose(): void {
    this.disposed = true
    this.material.dispose()
    disposeNameTag(this.nameTag)
    this.skins.forEach((skin) => skin.dispose())
  }

  private haunt(ghost: boolean): void {
    if (ghost === this.ghost) return
    this.ghost = ghost
    this.blob.visible = !ghost
    this.fade()
  }

  // A sick player shows a sickly glow, which the others can see.
  private shine(glowing: boolean): void {
    if (glowing === this.glowing) return
    this.glowing = glowing
    this.paintGlow()
  }

  private paintGlow(): void {
    this.skins.forEach((skin) => {
      if (!(skin instanceof THREE.MeshStandardMaterial)) return
      skin.emissive.set(this.glowing ? 0x8be28b : 0x000000)
      skin.emissiveIntensity = this.glowing ? 0.6 : 0
    })
  }

  private fade(): void {
    this.skins.forEach((skin) => {
      skin.transparent = this.ghost
      skin.opacity = this.ghost ? GHOST_OPACITY : 1
      skin.needsUpdate = true
    })
    this.group.traverse((object) => {
      if (object instanceof THREE.Mesh && object.material !== this.material) object.castShadow = !this.ghost
    })
  }

  private play(clip: string): void {
    if (clip === this.clip) return
    this.actions[this.clip]?.fadeOut(FADE_SECONDS)
    this.actions[clip]?.reset().fadeIn(FADE_SECONDS).play()
    this.clip = clip
  }

  private async dress(outfit: Outfit): Promise<void> {
    const { model, animations, skins } = await loadFigure(outfit, this.material)
    if (this.disposed) return skins.forEach((skin) => skin.dispose())
    this.skins = skins
    this.group.add(model)
    this.paintGlow()
    this.fade()
    this.mixer = new THREE.AnimationMixer(model)
    this.actions = Object.fromEntries(animations.map((a) => [a.name, this.mixer!.clipAction(a)]))
    this.actions[this.clip]?.play()
  }
}
