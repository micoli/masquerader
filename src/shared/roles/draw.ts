import type { Role } from '../core/types'
import { type RoleChances, SPECIAL_ROLES, type SpecialRole, sideOf, TEAM_SIZES } from './roles'

export interface Candidate {
  id: string
  role: Role
  // A player whose team was forced for debugging is never turned into a neutral.
  forced: boolean
}

export interface Draw {
  specials: Map<string, SpecialRole>
  lovers: [string, string] | null
}

const shuffled = <T>(items: readonly T[], random: () => number): T[] =>
  items
    .map((item) => ({ item, order: random() }))
    .sort((a, b) => a.order - b.order)
    .map(({ item }) => item)

// Who plays as an impostor: the forced ones first, then at random.
export const drawImpostors = (ids: string[], count: number, forced: ReadonlyMap<string, Role>, random: () => number): Set<string> => {
  const order = ids
    .map((id) => ({ id, order: forced.get(id) === 'impostor' ? -1 : random() }))
    .sort((a, b) => a.order - b.order)
    .map(({ id }) => id)
  return new Set(order.filter((id) => forced.get(id) !== 'crewmate').slice(0, count))
}

const pick = <T>(items: T[], random: () => number): T => items[Math.floor(random() * items.length)]!

// Teams are already drawn: each active role then rolls its chance and replaces a plain player of its side.
export const drawRoles = (players: Candidate[], chances: RoleChances, loversChance: number, random: () => number): Draw => {
  const specials = new Map<string, SpecialRole>()
  const plain = (role: Role) => players.filter((p) => p.role === role && !specials.has(p.id))
  const impostors = players.filter((p) => p.role === 'impostor').length
  const active = shuffled(
    SPECIAL_ROLES.filter((role) => chances[role] > 0),
    random,
  )

  active.forEach((role) => {
    if (random() * 100 >= chances[role]) return
    const side = sideOf(role)
    const pool = plain(side === 'impostor' ? 'impostor' : 'crewmate')
    if (side !== 'impostor' && plain('crewmate').length <= TEAM_SIZES.plainCrewmates) return
    if (side === 'neutral' && players.length < TEAM_SIZES.neutralMinPlayers) return
    if (role === 'valet' && impostors < 2) return
    const eligible = side === 'neutral' ? pool.filter((p) => !p.forced) : pool
    if (!eligible.length) return
    specials.set(pick(eligible, random).id, role)
  })

  const lovers =
    loversChance > 0 && players.length >= TEAM_SIZES.loversMinPlayers && random() * 100 < loversChance ? shuffled(players, random) : null
  return { specials, lovers: lovers ? [lovers[0]!.id, lovers[1]!.id] : null }
}
