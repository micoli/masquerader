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
