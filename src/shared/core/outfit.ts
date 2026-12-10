import { BOT_NAMES, COLORS, SILHOUETTES } from './identity'

export interface Outfit {
  silhouette: string
}

// What a player asks to look like; the colour is only a preference, granted when free.
export interface Dress {
  outfit: Outfit
  color: string | null
}

const READY_MADE_SILHOUETTES = [
  'character-male-a',
  'character-female-a',
  'character-male-b',
  'character-male-c',
  'character-male-d',
  'character-female-b',
  'character-male-e',
  'character-female-c',
  'character-male-f',
  'character-female-d',
]

export const READY_MADE_OUTFITS: Record<string, Outfit> = Object.fromEntries(
  BOT_NAMES.map((name, index) => [name, { silhouette: READY_MADE_SILHOUETTES[index] }]),
)

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null

export const sanitizeOutfit = (raw: unknown, fallback: Outfit): Outfit => {
  if (!isRecord(raw)) return fallback
  const silhouette = SILHOUETTES.includes(raw.silhouette as string) ? (raw.silhouette as string) : fallback.silhouette
  return { silhouette }
}

export const sanitizeColor = (raw: unknown): string | null => (COLORS.includes(raw as string) ? (raw as string) : null)

export const sameOutfit = (a: Outfit, b: Outfit) => a.silhouette === b.silhouette
