import type { SessionState } from '../../net/session'
import { BUILDINGS } from '../../shared/building/building'
import { locate, sameSpot } from '../../shared/building/locate'
import type { Snapshot } from '../../shared/core/types'

// What only the renderer reads: it moves on every snapshot while the interface stays the same.
const SCENE: ReadonlySet<string> = new Set(['players', 'bodies', 'trail', 'surveillance', 'clock', 'viewpoint'])

const equal = (a: unknown, b: unknown): boolean => {
  if (a === b) return true
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return false
  if (Array.isArray(a) !== Array.isArray(b)) return false
  const keysA = Object.keys(a)
  if (keysA.length !== Object.keys(b).length) return false
  return keysA.every((key) => key in b && equal((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key]))
}

const whereabouts = ({ building, players, selfId }: Snapshot) => {
  const self = players.find((player) => player.id === selfId)
  const place = BUILDINGS[building]
  return self && place ? locate(place, self) : null
}

const sameRoom = (before: Snapshot, after: Snapshot): boolean => {
  const a = whereabouts(before)
  const b = whereabouts(after)
  return a && b ? sameSpot(a, b) : a === b
}

// True when every interface component would draw the same, so React need not render again.
export const sameInterface = (before: Snapshot, after: Snapshot): boolean => {
  if (before === after) return true
  const keys = Object.keys(after) as (keyof Snapshot)[]
  if (keys.length !== Object.keys(before).length) return false
  return keys.every((key) => SCENE.has(key) || equal(before[key], after[key])) && sameRoom(before, after)
}

export const sameSessionState = (before: SessionState, after: SessionState): boolean => {
  if (before.error !== after.error || before.awaySince !== after.awaySince) return false
  if (!before.snapshot || !after.snapshot) return before.snapshot === after.snapshot
  return sameInterface(before.snapshot, after.snapshot)
}
