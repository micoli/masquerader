interface Heir {
  id: string
  bot: boolean
  connected: boolean
  waiting: boolean
  alive: boolean
}

// The human who takes over if the host disappears: a ghost, then the living who joined first, then a waiting player.
export const successorOf = (players: Heir[], host: string): string | null => {
  const rank = (p: Heir) => (p.waiting ? 2 : p.alive ? 1 : 0)
  return players.filter((p) => !p.bot && p.connected && p.id !== host).sort((a, b) => rank(a) - rank(b))[0]?.id ?? null
}
