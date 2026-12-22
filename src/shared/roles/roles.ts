export const CREWMATE_ROLES = [
  'butler',
  'bodyguard',
  'perfumer',
  'doorman',
  'fortuneTeller',
  'firefighter',
  'penitent',
  'archivist',
] as const
export const IMPOSTOR_ROLES = [
  'poisoner',
  'pickpocket',
  'forger',
  'blackWidow',
  'prompter',
  'illusionist',
  'falseWitness',
  'valet',
  'sprinter',
] as const
export const NEUTRAL_ROLES = ['jester', 'blackmailer', 'gambler'] as const
export const SPECIAL_ROLES = [...CREWMATE_ROLES, ...IMPOSTOR_ROLES, ...NEUTRAL_ROLES] as const

export type SpecialRole = (typeof SPECIAL_ROLES)[number]
export type Allegiance = 'crewmate' | 'impostor' | 'neutral'

// How a power picks its target: the nearest player in sight, a player or a room from a list, or nothing.
export type Aim = 'near' | 'player' | 'room' | 'none'

// When a power can be used again: after a cooldown, once between two meetings, once a round, when the sabotage allows it.
export type Rhythm = 'cooldown' | 'meeting' | 'round' | 'sabotage' | 'passive'

export interface RoleSpec {
  side: Allegiance
  aim: Aim
  rhythm: Rhythm
  cooldown?: number
}

export const SPECS: Record<SpecialRole, RoleSpec> = {
  butler: { side: 'crewmate', aim: 'none', rhythm: 'meeting' },
  bodyguard: { side: 'crewmate', aim: 'player', rhythm: 'meeting' },
  perfumer: { side: 'crewmate', aim: 'player', rhythm: 'cooldown', cooldown: 30 },
  doorman: { side: 'crewmate', aim: 'room', rhythm: 'round' },
  fortuneTeller: { side: 'crewmate', aim: 'near', rhythm: 'meeting' },
  firefighter: { side: 'crewmate', aim: 'none', rhythm: 'passive' },
  penitent: { side: 'crewmate', aim: 'none', rhythm: 'passive' },
  archivist: { side: 'crewmate', aim: 'none', rhythm: 'passive' },
  poisoner: { side: 'impostor', aim: 'none', rhythm: 'passive' },
  pickpocket: { side: 'impostor', aim: 'near', rhythm: 'cooldown', cooldown: 30 },
  forger: { side: 'impostor', aim: 'near', rhythm: 'cooldown', cooldown: 45 },
  blackWidow: { side: 'impostor', aim: 'none', rhythm: 'passive' },
  prompter: { side: 'impostor', aim: 'room', rhythm: 'sabotage' },
  illusionist: { side: 'impostor', aim: 'none', rhythm: 'round' },
  falseWitness: { side: 'impostor', aim: 'player', rhythm: 'round' },
  valet: { side: 'impostor', aim: 'none', rhythm: 'round' },
  sprinter: { side: 'impostor', aim: 'none', rhythm: 'passive' },
  jester: { side: 'neutral', aim: 'none', rhythm: 'passive' },
  blackmailer: { side: 'neutral', aim: 'none', rhythm: 'passive' },
  gambler: { side: 'neutral', aim: 'none', rhythm: 'passive' },
}

export const CHANCES = [0, 25, 50, 75, 100] as const

export type Chance = (typeof CHANCES)[number]
export type RoleChances = Record<SpecialRole, Chance>

export const noChances = (): RoleChances => Object.fromEntries(SPECIAL_ROLES.map((role) => [role, 0])) as RoleChances

export const isSpecialRole = (value: unknown): value is SpecialRole => SPECIAL_ROLES.some((role) => role === value)

export const sideOf = (role: SpecialRole): Allegiance => SPECS[role].side

// The team a special role plays for: a neutral plays as a crewmate but is counted apart.
export const teamOf = (role: SpecialRole): 'crewmate' | 'impostor' => (SPECS[role].side === 'impostor' ? 'impostor' : 'crewmate')

export const isNeutral = (role: SpecialRole | null | undefined): boolean => !!role && SPECS[role].side === 'neutral'

export const TEAM_SIZES = { neutralMinPlayers: 6, loversMinPlayers: 6, plainCrewmates: 2 }

export const POWER_REACH = 3
export const PRACTICE_COOLDOWN = 5
export const DISGUISE_SECONDS = 15
export const SCENT_SECONDS = 30
export const DARK_ROOM_SECONDS = 20
export const REGISTER_DELAY = 10
export const FIREFIGHTER_SECONDS = 8
export const GAMBLER_WINS = 3
export const OPENING_POWER_COOLDOWN = 15
