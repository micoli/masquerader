import * as THREE from 'three'
import type { Building } from '../shared/building/building'
import type { PlayerState } from '../shared/core/types'
import { createPerformanceEffect, type PerformanceEffect } from './performanceEffect'

// One effect per player seen working on a visual task.
export class Performances {
  readonly group = new THREE.Group()
  private readonly effects = new Map<string, PerformanceEffect & { key: string }>()

  sync(players: PlayerState[], time: number, building: Building): void {
    const current = new Map<string, NonNullable<PlayerState['performing']>>(
      players.flatMap(({ id, performing }) =>
        performing ? [[`${id}-${performing.kind}-${performing.station.x}-${performing.station.y}`, performing]] : [],
      ),
    )
    this.effects.forEach((effect, key) => {
      if (!current.has(key)) this.remove(effect)
    })
    current.forEach((performance, key) => {
      const effect = this.effects.get(key) ?? this.add(key, performance, building)
      effect.animate(time)
    })
  }

  dispose(): void {
    this.effects.forEach((effect) => this.remove(effect))
  }

  private add(key: string, performance: NonNullable<PlayerState['performing']>, building: Building) {
    const effect = { ...createPerformanceEffect(performance, building), key }
    this.effects.set(key, effect)
    this.group.add(effect.group)
    return effect
  }

  private remove(effect: PerformanceEffect & { key: string }): void {
    this.group.remove(effect.group)
    effect.dispose()
    this.effects.delete(effect.key)
  }
}
