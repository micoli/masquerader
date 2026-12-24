import type { Actor } from '../core/player'
import type { VictoryCause, Winner } from '../core/types'
import { isNeutral } from '../roles/roles'

// Who has won so far; null while the round goes on.
export const verdict = (players: Actor[], progress: number | null, departed: boolean): { winner: Winner; cause: VictoryCause } | null => {
  if (progress === 1) return { winner: 'crewmate', cause: 'tasks' }
  const living = players.filter((p) => p.alive && !p.waiting)
  const impostors = living.filter((p) => p.role === 'impostor').length
  const crew = living.filter((p) => p.role === 'crewmate' && !isNeutral(p.special)).length
  if (impostors > 0 && impostors < crew) return null
  if (impostors) return { winner: 'impostor', cause: 'parity' }
  return { winner: 'crewmate', cause: departed ? 'desertion' : 'ejection' }
}

// The winning team, the neutrals who reached their goal, and lovers who are both alive.
export const winnersOf = (players: Actor[], winner: Winner, achieved: ReadonlySet<string>, jester?: string): Set<string> => {
  if (winner === 'nobody') return new Set()
  const present = players.filter((p) => !p.waiting)
  const won = present.filter((p) => (p.role === winner && !isNeutral(p.special)) || achieved.has(p.id) || p.id === jester)
  const inLove = present.filter((p) => p.alive && !!p.lover && players.some(({ id, alive }) => id === p.lover && alive))
  return new Set([...won, ...inLove].map(({ id }) => id))
}
