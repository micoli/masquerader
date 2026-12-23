import {
  COCOON_FREEING_SECONDS,
  COCOON_SECONDS,
  FREEING_RANGE,
  FREEING_SECONDS,
  SEIZE_GRACE_SECONDS,
  SEIZED_SECONDS,
  SEIZED_TERROR,
  TENTACLE_REACH,
} from '../core/config'
import { distance, type Player } from '../core/player'
import type { Monster } from './monsters'

export const release = (player: Player, grace: number): void => {
  player.seized = null
  player.cocooned = false
  player.freed = 0
  player.grace = grace
  player.freeing = false
}

// A tentacle or a cocoon holds its prey until time runs out or another player frees them.
// An awake tentacle holds whoever comes within its reach; another player nearby frees them by holding the action.
// Returns the terror the seizures caused.
export const stepSeizure = (players: Player[], monsters: Monster[], awake: boolean, dt: number): number => {
  const living = players.filter((p) => p.alive && !p.waiting)
  players.forEach((player) => {
    player.grace = Math.max(0, player.grace - dt)
    if (!player.alive || player.waiting) release(player, 0)
  })
  let terror = 0
  if (awake) {
    monsters
      .filter(({ kind }) => kind === 'tentacle')
      .forEach((tentacle) =>
        living
          .filter((p) => p.seized === null && p.grace === 0 && !p.vent && distance(tentacle, p) <= TENTACLE_REACH)
          .forEach((p) => {
            p.seized = 0
            p.freed = 0
            terror += SEIZED_TERROR
          }),
      )
  }
  living
    .filter((p) => p.seized !== null)
    .forEach((player) => {
      player.seized! += dt
      const helped = living.some((h) => h !== player && h.seized === null && h.freeing && distance(h, player) <= FREEING_RANGE)
      player.freed = helped ? player.freed + dt : 0
      const [freeing, held] = player.cocooned ? [COCOON_FREEING_SECONDS, COCOON_SECONDS] : [FREEING_SECONDS, SEIZED_SECONDS]
      if (player.freed >= freeing || player.seized! >= held) release(player, SEIZE_GRACE_SECONDS)
    })
  return terror
}
