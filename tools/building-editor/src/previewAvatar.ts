import type * as THREE from 'three'
import { readKeyboard } from '../../../src/game/input'
import { PlayerMesh } from '../../../src/game/playerMesh'
import type { Building } from '../../../src/shared/building/building'
import { shutBy } from '../../../src/shared/building/doors'
import { PLAYER_SPEED } from '../../../src/shared/core/config'
import { COLORS } from '../../../src/shared/core/identity'
import { READY_MADE_OUTFITS } from '../../../src/shared/core/outfit'
import type { Point } from '../../../src/shared/core/types'
import { collides, move } from '../../../src/shared/space/movement'

const INFO = {
  id: 'preview',
  name: 'You',
  color: COLORS[0]!,
  outfit: READY_MADE_OUTFITS.Arlequin!,
  bot: false,
  connected: true,
  waiting: false,
  dead: false,
}

// A walker driven by the keyboard, bound by the same walls and shut doors as a player.
export class PreviewAvatar {
  readonly position: Point = { x: 0, y: 0 }
  private readonly mesh = new PlayerMesh(INFO)
  private angle = 0

  get group(): THREE.Group {
    return this.mesh.group
  }

  respawn({ spawn }: Building): void {
    this.position.x = spawn.x
    this.position.y = spawn.y
  }

  isStuckIn(building: Building): boolean {
    return this.isStuckAt(building, this.position.x, this.position.y)
  }

  isStuckAt(building: Building, x: number, y: number): boolean {
    return collides(building, x, y)
  }

  placeAt(x: number, y: number): void {
    this.position.x = x
    this.position.y = y
  }

  update(dt: number, building: Building, shutRoom: string | null): void {
    const { x, y } = readKeyboard()
    const length = Math.hypot(x, y)
    const moving = length > 0
    if (moving) {
      const scale = (PLAYER_SPEED * dt) / Math.max(1, length)
      Object.assign(this.position, move(building, this.position, x * scale, y * scale, shutBy(shutRoom, building)))
      this.angle = Math.atan2(y, x)
    }
    this.mesh.apply({ id: INFO.id, ...this.position, angle: this.angle, moving, ghost: false, vented: false }, dt)
  }

  dispose(): void {
    this.mesh.dispose()
  }
}
