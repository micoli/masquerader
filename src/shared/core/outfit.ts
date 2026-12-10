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

export interface Tints {
  main: string
  second: string
}

export interface Outfit {
  silhouette: string
  mask: string
  tints: Tints
}

// What a player asks to look like; the colour is only a preference, granted when free.
export interface Dress {
  outfit: Outfit
  color: string | null
}

const READY_MADE: [silhouette: string, mask: string, main: string, second: string][] = [
  ['character-male-a', 'cat', 'scarlet', 'emerald'],
  ['character-female-a', 'domino', 'ivory', 'royal'],
  ['character-male-b', 'venetian', 'ivory', 'ivory'],
  ['character-male-c', 'domino', 'charcoal', 'charcoal'],
  ['character-male-d', 'venetian', 'burgundy', 'gold'],
  ['character-female-b', 'feathered', 'teal', 'ivory'],
  ['character-male-e', 'cat', 'olive', 'ivory'],
  ['character-female-c', 'feathered', 'plum', 'gold'],
  ['character-male-f', 'venetian', 'ivory', 'charcoal'],
  ['character-female-d', 'feathered', 'amber', 'navy'],
]

export const READY_MADE_OUTFITS: Record<string, Outfit> = Object.fromEntries(
  BOT_NAMES.map((name, index) => {
    const [silhouette, mask, main, second] = READY_MADE[index]
    return [name, { silhouette, mask, tints: { main, second } }]
  }),
)

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null

const pick = (raw: unknown, options: string[], fallback: string): string => (options.includes(raw as string) ? (raw as string) : fallback)

export const sanitizeOutfit = (raw: unknown, fallback: Outfit): Outfit => {
  if (!isRecord(raw)) return fallback
  const tints = isRecord(raw.tints) ? raw.tints : {}
  return {
    silhouette: pick(raw.silhouette, SILHOUETTES, fallback.silhouette),
    mask: pick(raw.mask, MASKS, fallback.mask),
    tints: {
      main: pick(tints.main, TINT_IDS, fallback.tints.main),
      second: pick(tints.second, TINT_IDS, fallback.tints.second),
    },
  }
}

export const sanitizeColor = (raw: unknown): string | null => (COLORS.includes(raw as string) ? (raw as string) : null)

export const outfitKey = ({ silhouette, mask, tints }: Outfit) => [silhouette, mask, tints.main, tints.second].join('|')

export const sameOutfit = (a: Outfit, b: Outfit) => outfitKey(a) === outfitKey(b)
