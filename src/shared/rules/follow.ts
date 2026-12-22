import type { Point } from '../core/types'

export const FOLLOW_HOLD_SECONDS = 3

// Whom a ghost follows, and where that player was last seen alive.
export interface Following extends Point {
  id: string
  // Seconds since that player died or left.
  gone: number
}

export const follow = (id: string, { x, y }: Point): Following => ({ id, x, y, gone: 0 })

// The view holds for a while where the followed player disappeared, then goes back to the ghost.
export const stepFollowing = (following: Following, target: Point | undefined, dt: number): Following | null => {
  if (target) return follow(following.id, target)
  const gone = following.gone + dt
  return gone < FOLLOW_HOLD_SECONDS ? { ...following, gone } : null
}

interface Candidate {
  id: string
  dead: boolean
  waiting: boolean
}

// The living player before or after the followed one in the roster, wrapping around.
export const neighbour = (roster: Candidate[], current: string | null, step: 1 | -1): string | null => {
  const from = roster.findIndex(({ id }) => id === current)
  const start = from < 0 && step < 0 ? 0 : from
  for (let i = 1; i <= roster.length; i++) {
    const candidate = roster[(start + step * i + roster.length * 2) % roster.length]!
    if (!candidate.dead && !candidate.waiting) return candidate.id
  }
  return null
}
