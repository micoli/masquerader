import type { Actor } from '../core/player'
import type { Phase } from '../core/types'
import type { RoundRecord } from './roundRecord'

export interface Graveyard<P extends Actor> {
  phase: Phase
  players: ReadonlyMap<string, P>
  record: RoundRecord | null
  // Where a world with positions leaves a body.
  fallen?: (victim: P) => void
}

const fall = <P extends Actor>({ fallen }: Graveyard<P>, victim: P): void => {
  victim.alive = false
  fallen?.(victim)
}

// The lover of whoever dies dies too, leaving a body unless the death came from a vote.
export const heartbreak = <P extends Actor>(yard: Graveyard<P>, dead: P): void => {
  const lover = dead.lover ? yard.players.get(dead.lover) : undefined
  if (!lover?.alive) return
  if (yard.phase === 'playing') fall(yard, lover)
  lover.alive = false
  lover.announced = yard.phase !== 'playing'
  yard.record?.heartbreak(lover.id)
  heartbreak(yard, lover)
}

// A player killed by another: a murder on the record, and a broken heart if they were in love.
export const slay = <P extends Actor>(yard: Graveyard<P>, killerId: string, victim: P): void => {
  fall(yard, victim)
  yard.record?.kill(killerId, victim.id)
  heartbreak(yard, victim)
}
