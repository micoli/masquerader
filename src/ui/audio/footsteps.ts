import type { PlayerState } from '../../shared/core/types'

export const STEP_INTERVAL_MS = 380
export const HEARING_RANGE = 8

export interface Step {
  id: string
  gain: number
}

// The footsteps to play now: moving walkers within earshot, each at most once per interval, quieter with distance.
export const stepsDue = (players: PlayerState[], selfId: string, lastStep: Map<string, number>, now: number): Step[] => {
  const self = players.find((player) => player.id === selfId)
  if (!self) return []
  const steps: Step[] = []
  for (const player of players) {
    if (!player.moving || player.ghost || player.vented) continue
    if (now - (lastStep.get(player.id) ?? -Infinity) < STEP_INTERVAL_MS) continue
    const gain = 1 - Math.hypot(player.x - self.x, player.y - self.y) / HEARING_RANGE
    if (gain <= 0) continue
    lastStep.set(player.id, now)
    steps.push({ id: player.id, gain: player.id === selfId ? gain * 0.6 : gain })
  }
  return steps
}
