import type { PlayerInfo } from '../../shared/core/types'

// Humans first, then bots, each group in alphabetical order.
export const sortRoster = (roster: PlayerInfo[]): PlayerInfo[] =>
  [...roster].sort((a, b) => Number(a.bot) - Number(b.bot) || a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }))
