import { UNIVERSES, type Universe } from '../building/buildingSchema'
import { BOT_NAMES, COLORS, SILHOUETTES } from './identity'

export const TINTS: Record<string, string> = {
  ivory: '#efe6d2',
  charcoal: '#2a2730',
  burgundy: '#7a1f2b',
  scarlet: '#c0392b',
  amber: '#d98a1c',
  gold: '#d4b13f',
  olive: '#6b7a2e',
  emerald: '#1f7a4d',
  teal: '#1f6f78',
  navy: '#22325e',
  royal: '#3d4fb0',
  plum: '#6a2c70',
}

export const TINT_IDS = Object.keys(TINTS)

export const MASKS = ['domino', 'venetian', 'feathered', 'cat']
export const HATS = ['tricorn', 'top-hat', 'bicorne', 'jester', 'cavalier']
export const GLOVES = ['short', 'gauntlet', 'opera']
export const CAPES = ['short', 'long', 'collared']

export interface Tints {
  main: string
  second: string
}

export interface Outfit {
  silhouette: string
  mask: string
  hat: string | null
  gloves: string | null
  cape: string | null
  tints: Tints
}

// A player's outfit in each universe; the one of the building's universe is worn.
export type Wardrobe = Record<Universe, Outfit>

// What a player asks to look like; the colour is only a preference, granted when free.
export interface Dress {
  wardrobe: Wardrobe
  color: string | null
}

type ReadyMade = [
  silhouette: string,
  mask: string,
  hat: string | null,
  gloves: string | null,
  cape: string | null,
  main: string,
  second: string,
]

const READY_MADE: ReadyMade[] = [
  ['character-male-a', 'cat', 'jester', null, null, 'scarlet', 'emerald'],
  ['character-female-a', 'domino', null, 'opera', null, 'ivory', 'royal'],
  ['character-male-b', 'venetian', 'top-hat', 'short', null, 'ivory', 'ivory'],
  ['character-male-c', 'domino', 'cavalier', null, 'long', 'charcoal', 'charcoal'],
  ['character-male-d', 'venetian', null, 'gauntlet', 'collared', 'burgundy', 'gold'],
  ['character-female-b', 'feathered', null, 'opera', 'short', 'teal', 'ivory'],
  ['character-male-e', 'cat', 'bicorne', null, null, 'olive', 'ivory'],
  ['character-female-c', 'feathered', 'tricorn', null, 'short', 'plum', 'gold'],
  ['character-male-f', 'venetian', 'jester', 'short', null, 'ivory', 'charcoal'],
  ['character-female-d', 'feathered', null, 'opera', 'long', 'amber', 'navy'],
]

export const READY_MADE_OUTFITS: Record<string, Outfit> = Object.fromEntries(
  BOT_NAMES.map((name, index) => {
    const [silhouette, mask, hat, gloves, cape, main, second] = READY_MADE[index]
    return [name, { silhouette, mask, hat, gloves, cape, tints: { main, second } }]
  }),
)

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null

const pick = (raw: unknown, options: string[], fallback: string): string => (options.includes(raw as string) ? (raw as string) : fallback)

// An empty slot is a choice; only an unknown accessory falls back.
const pickOptional = (raw: unknown, options: string[], fallback: string | null): string | null => {
  if (raw === null) return null
  return options.includes(raw as string) ? (raw as string) : fallback
}

export const sanitizeOutfit = (raw: unknown, fallback: Outfit): Outfit => {
  if (!isRecord(raw)) return fallback
  const tints = isRecord(raw.tints) ? raw.tints : {}
  return {
    silhouette: pick(raw.silhouette, SILHOUETTES, fallback.silhouette),
    mask: pick(raw.mask, MASKS, fallback.mask),
    hat: pickOptional(raw.hat, HATS, fallback.hat),
    gloves: pickOptional(raw.gloves, GLOVES, fallback.gloves),
    cape: pickOptional(raw.cape, CAPES, fallback.cape),
    tints: {
      main: pick(tints.main, TINT_IDS, fallback.tints.main),
      second: pick(tints.second, TINT_IDS, fallback.tints.second),
    },
  }
}

export const sanitizeColor = (raw: unknown): string | null => (COLORS.includes(raw as string) ? (raw as string) : null)

export const outfitKey = ({ silhouette, mask, hat, gloves, cape, tints }: Outfit) =>
  [silhouette, mask, hat, gloves, cape, tints.main, tints.second].join('|')

export const sameOutfit = (a: Outfit, b: Outfit) => outfitKey(a) === outfitKey(b)

const everywhere = <T>(make: (universe: Universe) => T): Record<Universe, T> =>
  Object.fromEntries(UNIVERSES.map((universe) => [universe, make(universe)])) as Record<Universe, T>

export const wardrobeOf = (outfit: Outfit): Wardrobe => everywhere(() => outfit)

// The historical outfit is kept; the other universes start on a ready-made outfit drawn at random.
export const startingWardrobe = (historical: Outfit, random: () => number = Math.random): Wardrobe => {
  const readyMade = Object.values(READY_MADE_OUTFITS)
  return everywhere((universe) => (universe === 'historical' ? historical : readyMade[Math.floor(random() * readyMade.length)]))
}

export const sanitizeWardrobe = (raw: unknown, fallback: Wardrobe): Wardrobe =>
  everywhere((universe) => sanitizeOutfit(isRecord(raw) ? raw[universe] : null, fallback[universe]))
