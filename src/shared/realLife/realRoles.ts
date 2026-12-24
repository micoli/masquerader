import type { SpecialRole } from '../roles/roles'

// Why a role of the 3D game does not exist in a real house.
export type LeftOutReason = 'place' | 'looks' | 'remarks' | 'later'

export const LEFT_OUT: Partial<Record<SpecialRole, LeftOutReason>> = {
  butler: 'place',
  perfumer: 'place',
  doorman: 'place',
  blackWidow: 'place',
  prompter: 'place',
  forger: 'looks',
  illusionist: 'looks',
  sprinter: 'looks',
  falseWitness: 'remarks',
  valet: 'later',
}

export const isRealRole = (role: SpecialRole): boolean => !(role in LEFT_OUT)
