import type { Player } from '../core/player'
import type { Phase } from '../core/types'
import type { Corpse } from '../roles/powers'
import type { RoundRecord } from './roundRecord'

export interface Graveyard {
  phase: Phase
  players: ReadonlyMap<string, Player>
  bodies: Corpse[]
  record: RoundRecord | null
  dropFakeOf: (id: string) => void
}

const fall = ({ bodies, dropFakeOf }: Graveyard, victim: Player): void => {
  victim.alive = false
  dropFakeOf(victim.id)
  bodies.push({ id: victim.id, x: victim.x, y: victim.y })
}

// The lover of whoever dies dies too, leaving a body unless the death came from a vote.
export const heartbreak = (yard: Graveyard, dead: Player): void => {
  const lover = dead.lover ? yard.players.get(dead.lover) : undefined
  if (!lover?.alive) return
  if (yard.phase === 'playing') fall(yard, lover)
  lover.alive = false
  lover.announced = yard.phase !== 'playing'
  yard.record?.heartbreak(lover.id)
  heartbreak(yard, lover)
}

// A player killed by another: a body, a murder on the record, and a broken heart if they were in love.
export const slay = (yard: Graveyard, killerId: string, victim: Player): void => {
  fall(yard, victim)
  yard.record?.kill(killerId, victim.id)
  heartbreak(yard, victim)
}
