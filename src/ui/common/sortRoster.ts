// Humans first, then bots, each group in alphabetical order.
export const sortRoster = <T extends { bot: boolean; name: string }>(roster: T[]): T[] =>
  [...roster].sort((a, b) => Number(a.bot) - Number(b.bot) || a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }))
