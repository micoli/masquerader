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

export interface Catalog {
  masks: string[]
  hats: string[]
  gloves: string[]
  capes: string[]
  // Without a mask, the cape is what shows the player colour.
  capeRequired?: boolean
}

// The accessories each universe offers; a model exists for each as `<kind>-<id>`.
export const CATALOGS: Record<Universe, Catalog> = {
  historical: {
    masks: ['domino', 'venetian', 'feathered', 'cat'],
    hats: ['tricorn', 'top-hat', 'bicorne', 'jester', 'cavalier'],
    gloves: ['short', 'gauntlet', 'opera'],
    capes: ['short', 'long', 'collared'],
  },
  'science-fiction': {
    masks: ['visor', 'helmet', 'goggles', 'respirator'],
    hats: ['headset', 'antenna', 'crew-cap'],
    gloves: ['tech', 'power'],
    capes: ['jetpack', 'mantle'],
  },
  horror: {
    masks: [],
    hats: ['sou-wester', 'cowboy', 'homburg', 'newsboy', 'cloche'],
    gloves: ['wraps'],
    capes: ['robe', 'sea-cloak'],
    capeRequired: true,
  },
}

export const MASKS = CATALOGS.historical.masks
export const HATS = CATALOGS.historical.hats
export const GLOVES = CATALOGS.historical.gloves
export const CAPES = CATALOGS.historical.capes

export interface Tints {
  main: string
  second: string
}

export interface Outfit {
  silhouette: string
  mask: string | null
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
  mask: string | null,
  hat: string | null,
  gloves: string | null,
  cape: string | null,
  main: string,
  second: string,
]

const READY_MADE_HISTORICAL: ReadyMade[] = [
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
  ['character-female-e', 'domino', 'tricorn', 'short', 'collared', 'royal', 'gold'],
  ['character-male-a', 'feathered', 'top-hat', null, 'long', 'emerald', 'ivory'],
  ['character-female-f', 'cat', null, 'opera', 'short', 'scarlet', 'charcoal'],
  ['character-male-d', 'cat', 'bicorne', 'gauntlet', null, 'navy', 'amber'],
  ['character-female-e', 'venetian', 'jester', null, 'collared', 'teal', 'plum'],
  ['character-male-c', 'feathered', 'cavalier', 'short', 'long', 'amber', 'burgundy'],
]

const READY_MADE_SCIENCE_FICTION: ReadyMade[] = [
  ['character-male-a', 'visor', 'crew-cap', 'tech', 'mantle', 'navy', 'gold'],
  ['character-female-a', 'helmet', null, 'power', 'jetpack', 'ivory', 'royal'],
  ['character-male-b', 'goggles', 'headset', 'tech', null, 'teal', 'ivory'],
  ['character-male-c', 'respirator', null, 'power', 'jetpack', 'charcoal', 'amber'],
  ['character-male-d', 'visor', 'antenna', null, 'mantle', 'scarlet', 'ivory'],
  ['character-female-b', 'goggles', 'crew-cap', 'tech', null, 'emerald', 'ivory'],
  ['character-male-e', 'helmet', null, 'tech', 'mantle', 'olive', 'charcoal'],
  ['character-female-c', 'visor', 'headset', null, 'jetpack', 'plum', 'gold'],
  ['character-male-f', 'respirator', 'antenna', 'power', null, 'amber', 'navy'],
  ['character-female-d', 'goggles', null, 'tech', 'mantle', 'royal', 'ivory'],
  ['character-female-e', 'visor', 'antenna', 'tech', 'jetpack', 'teal', 'charcoal'],
  ['character-male-a', 'helmet', 'headset', null, 'mantle', 'amber', 'royal'],
  ['character-female-f', 'respirator', null, 'power', null, 'scarlet', 'ivory'],
  ['character-male-d', 'goggles', 'crew-cap', 'tech', 'jetpack', 'olive', 'gold'],
  ['character-female-e', 'helmet', 'antenna', null, 'mantle', 'burgundy', 'navy'],
  ['character-male-c', 'visor', null, 'tech', null, 'ivory', 'emerald'],
]

const READY_MADE_HORROR: ReadyMade[] = [
  ['character-male-a', null, null, 'wraps', 'robe', 'charcoal', 'scarlet'],
  ['character-female-a', null, 'cowboy', null, 'robe', 'plum', 'gold'],
  ['character-male-b', null, null, 'wraps', 'sea-cloak', 'olive', 'ivory'],
  ['character-male-c', null, 'sou-wester', 'wraps', 'robe', 'teal', 'charcoal'],
  ['character-male-d', null, 'newsboy', 'wraps', 'sea-cloak', 'burgundy', 'ivory'],
  ['character-female-b', null, null, 'wraps', 'robe', 'ivory', 'burgundy'],
  ['character-male-e', null, 'sou-wester', null, 'sea-cloak', 'navy', 'amber'],
  ['character-female-c', null, 'homburg', 'wraps', 'robe', 'emerald', 'gold'],
  ['character-male-f', null, null, 'wraps', 'robe', 'charcoal', 'ivory'],
  ['character-female-d', null, 'cloche', null, 'sea-cloak', 'scarlet', 'charcoal'],
  ['character-female-e', null, 'cloche', 'wraps', 'robe', 'plum', 'ivory'],
  ['character-male-a', null, 'homburg', null, 'sea-cloak', 'olive', 'charcoal'],
  ['character-female-f', null, null, 'wraps', 'robe', 'burgundy', 'gold'],
  ['character-male-d', null, 'cowboy', 'wraps', 'sea-cloak', 'teal', 'amber'],
  ['character-female-e', null, 'newsboy', null, 'robe', 'navy', 'ivory'],
  ['character-male-c', null, null, 'wraps', 'sea-cloak', 'scarlet', 'charcoal'],
]

const outfitOf = ([silhouette, mask, hat, gloves, cape, main, second]: ReadyMade): Outfit => ({
  silhouette,
  mask,
  hat,
  gloves,
  cape,
  tints: { main, second },
})

// In the order of the bot names: each bot wears the outfit of its rank in every universe.
export const READY_MADE: Record<Universe, Outfit[]> = {
  historical: READY_MADE_HISTORICAL.map(outfitOf),
  'science-fiction': READY_MADE_SCIENCE_FICTION.map(outfitOf),
  horror: READY_MADE_HORROR.map(outfitOf),
}

export const READY_MADE_OUTFITS: Record<string, Outfit> = Object.fromEntries(
  BOT_NAMES.map((name, index) => [name, READY_MADE.historical[index]]),
)

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null

const pick = (raw: unknown, options: string[], fallback: string): string => (options.includes(raw as string) ? (raw as string) : fallback)

// An empty slot is a choice; only an unknown accessory falls back.
const pickOptional = (raw: unknown, options: string[], fallback: string | null): string | null => {
  if (raw === null) return null
  return options.includes(raw as string) ? (raw as string) : fallback
}

export const sanitizeOutfit = (raw: unknown, fallback: Outfit, universe: Universe = 'historical'): Outfit => {
  if (!isRecord(raw)) return fallback
  const tints = isRecord(raw.tints) ? raw.tints : {}
  const catalog = CATALOGS[universe]
  return {
    silhouette: pick(raw.silhouette, SILHOUETTES, fallback.silhouette),
    mask: catalog.masks.length ? pick(raw.mask, catalog.masks, fallback.mask ?? catalog.masks[0]) : null,
    hat: pickOptional(raw.hat, catalog.hats, fallback.hat),
    gloves: pickOptional(raw.gloves, catalog.gloves, fallback.gloves),
    cape: catalog.capeRequired
      ? pick(raw.cape, catalog.capes, fallback.cape ?? catalog.capes[0])
      : pickOptional(raw.cape, catalog.capes, fallback.cape),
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
export const startingWardrobe = (historical: Outfit, random: () => number = Math.random): Wardrobe =>
  everywhere((universe) =>
    universe === 'historical' ? historical : READY_MADE[universe][Math.floor(random() * READY_MADE[universe].length)],
  )

const draw = <T>(options: T[], random: () => number): T => options[Math.floor(random() * options.length)]

// An accessory that may be left off is worn about two times out of three.
const drawOptional = (options: string[], random: () => number): string | null => (random() < 1 / 3 ? null : draw(options, random))

export const randomOutfit = (universe: Universe, random: () => number = Math.random): Outfit => {
  const catalog = CATALOGS[universe]
  return {
    silhouette: draw(SILHOUETTES, random),
    mask: catalog.masks.length ? draw(catalog.masks, random) : null,
    hat: drawOptional(catalog.hats, random),
    gloves: drawOptional(catalog.gloves, random),
    cape: catalog.capeRequired ? draw(catalog.capes, random) : drawOptional(catalog.capes, random),
    tints: { main: draw(TINT_IDS, random), second: draw(TINT_IDS, random) },
  }
}

// A bot wears, in each universe, the ready-made outfit of its rank among the bot names.
export const botWardrobe = (name: string): Wardrobe | null => {
  const rank = BOT_NAMES.indexOf(name)
  return rank < 0 ? null : everywhere((universe) => READY_MADE[universe][rank])
}

export const sanitizeWardrobe = (raw: unknown, fallback: Wardrobe): Wardrobe =>
  everywhere((universe) => sanitizeOutfit(isRecord(raw) ? raw[universe] : null, fallback[universe], universe))
