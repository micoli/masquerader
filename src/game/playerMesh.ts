import * as THREE from 'three'
import type { PlayerInfo, PlayerState, Point } from '../shared/types'
import { loadCharacter } from './characters'
import { createMask } from './mask'
import { createNameTag, disposeNameTag } from './nameTag'

const SCALE = 1.6
const NAME_HEIGHT = 1.65
const SMOOTHING = 15
const FADE_SECONDS = 0.15
const GHOST_LIFT = 0.35
const FALL_SECONDS = 0.35
const LYING_HEIGHT = 0.2
const GHOST_OPACITY = 0.4

const BLOB_RADIUS = 0.5
const BLOB_OPACITY = 0.45

const blobTexture = (() => {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const ctx = canvas.getContext('2d')!
  const gradient = ctx.createRadialGradient(32, 32, 4, 32, 32, 32)
  gradient.addColorStop(0, 'rgba(0,0,0,1)')
  gradient.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 64, 64)
  return new THREE.CanvasTexture(canvas)
})()

const blobGeometry = new THREE.PlaneGeometry(BLOB_RADIUS * 2, BLOB_RADIUS * 2).rotateX(-Math.PI / 2)
const blobMaterial = new THREE.MeshBasicMaterial({ map: blobTexture, transparent: true, opacity: BLOB_OPACITY, depthWrite: false })

const discGeometry = new THREE.RingGeometry(0.32, 0.42, 24).rotateX(-Math.PI / 2)

export class PlayerMesh {
  readonly group = new THREE.Group()
  private readonly material: THREE.MeshStandardMaterial
  private mixer: THREE.AnimationMixer | null = null
  private actions: Record<string, THREE.AnimationAction> = {}
  private clip = 'idle'
  private skins: THREE.Material[] = []
  private ghost = false
  private readonly nameTag: THREE.Sprite
  private readonly blob = new THREE.Mesh(blobGeometry, blobMaterial)

  constructor({ name, color, character }: PlayerInfo) {
    this.material = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.25 })
    const disc = new THREE.Mesh(discGeometry, this.material)
    disc.position.y = 0.02
    this.nameTag = createNameTag(name, color)
    this.nameTag.position.y = NAME_HEIGHT
    this.blob.position.y = 0.015
    this.group.add(this.blob, disc, this.nameTag)
    this.group.visible = false
    void this.dress(character)
  }

  apply(state: PlayerState, dt: number): void {
    const target = new THREE.Vector3(state.x, 0, state.y)
    // A player coming into view must not slide from where they were last seen.
    if (!this.group.visible) this.group.position.copy(target)
    target.y = state.ghost ? GHOST_LIFT : 0
    this.group.position.lerp(target, Math.min(1, dt * SMOOTHING))
    this.haunt(state.ghost || state.vented)
    this.group.rotation.y = Math.atan2(Math.cos(state.angle), Math.sin(state.angle))
    this.group.visible = true
    this.play(state.moving ? 'walk' : 'idle')
    this.mixer?.update(dt)
  }

  lie({ x, y }: Point): void {
    this.nameTag.visible = false
    this.blob.visible = false
    this.group.position.set(x, 0, y)
    this.group.visible = true
  }

  fall(dt: number): void {
    const progress = Math.min(1, -this.group.rotation.x / (Math.PI / 2) + dt / FALL_SECONDS)
    this.group.rotation.x = (-Math.PI / 2) * progress
    this.group.position.y = LYING_HEIGHT * progress
  }

  hide(): void {
    this.group.visible = false
  }

  dispose(): void {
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

  private async dress(character: string): Promise<void> {
    const { model, animations } = await loadCharacter(character)
    const mask = createMask(this.material)
    model.add(mask)
    model.updateMatrixWorld(true)
    model.getObjectByName('head')?.attach(mask)
    model.scale.setScalar(SCALE)
    // Cloned models share their materials, which must differ for a ghost.
    model.traverse((object) => {
      if (!(object instanceof THREE.SkinnedMesh)) return
      object.material = object.material.clone()
      this.skins.push(object.material)
    })
    this.group.add(model)
    this.fade()
    this.mixer = new THREE.AnimationMixer(model)
    this.actions = Object.fromEntries(animations.map((a) => [a.name, this.mixer!.clipAction(a)]))
    this.actions[this.clip]?.play()
  }
}
