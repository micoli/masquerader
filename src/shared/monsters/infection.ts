// Seconds since the contact at which the symptoms show, and at which the player is lost.
export const SYMPTOMS_AT = 60
export const LOST_AT = 150

// 0 healthy, 1 carrier, 2 symptoms, 3 lost.
export type Stage = 0 | 1 | 2 | 3

export const stageOf = (infected: number | null | undefined): Stage => {
  if (infected === null || infected === undefined) return 0
  if (infected < SYMPTOMS_AT) return 1
  if (infected < LOST_AT) return 2
  return 3
}

export const isLost = (player: { infected?: number | null }): boolean => stageOf(player.infected) === 3

// A cure only works while the player can still be saved.
export const isCurable = (player: { infected?: number | null }): boolean => {
  const stage = stageOf(player.infected)
  return stage === 1 || stage === 2
}

// The infection worsens with time. Returns how many players are infected, and whether one was lost just now.
export const stepIncubation = (
  players: { alive: boolean; waiting: boolean; infected: number | null; immune: number }[],
  dt: number,
): { sick: number; lost: boolean } => {
  let sick = 0
  let lost = false
  players.forEach((player) => {
    player.immune = Math.max(0, player.immune - dt)
    if (!player.alive || player.waiting) player.infected = null
    if (player.infected === null) return
    const before = stageOf(player.infected)
    player.infected += dt
    sick++
    if (before < 3 && isLost(player)) lost = true
  })
  return { sick, lost }
}
