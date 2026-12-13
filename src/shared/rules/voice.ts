import type { Building } from '../building/building'
import { VOICE_FULL_RANGE, VOICE_RANGE } from '../core/config'
import type { Phase, Point } from '../core/types'
import { canSee } from '../space/visibility'

export interface Voice extends Point {
  id: string
  ghost: boolean
  vented: boolean
}

const VOLUME_STEP = 0.1

// Rounded so that a route only changes when a player moves noticeably.
const fade = (speaker: Point, listener: Point): number => {
  const distance = Math.hypot(speaker.x - listener.x, speaker.y - listener.y)
  const level = 1 - (distance - VOICE_FULL_RANGE) / (VOICE_RANGE - VOICE_FULL_RANGE)
  return Math.round(Math.min(1, Math.max(0, level)) / VOLUME_STEP) * VOLUME_STEP
}

// Ghosts are only heard by ghosts; the living hear each other through open space during a round.
export const volume = (building: Building, phase: Phase, speaker: Voice, listener: Voice): number => {
  if (speaker.id === listener.id) return 0
  if (phase === 'lobby' || phase === 'ended') return 1
  if (speaker.ghost) return listener.ghost ? 1 : 0
  if (phase === 'meeting') return 1
  if (speaker.vented) return 0
  if (listener.ghost) return fade(speaker, listener)
  return canSee(building, listener, speaker, VOICE_RANGE) ? fade(speaker, listener) : 0
}

export const hearing = (building: Building, phase: Phase, voices: Voice[]): Map<string, Map<string, number>> =>
  new Map(
    voices.map((listener) => [
      listener.id,
      new Map(voices.map((speaker) => [speaker.id, volume(building, phase, speaker, listener)] as const).filter(([, level]) => level > 0)),
    ]),
  )
