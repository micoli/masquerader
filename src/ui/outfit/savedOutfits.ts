import type { Universe } from '../../shared/building/buildingSchema'
import { type Outfit, READY_MADE, sanitizeColor, sanitizeOutfit } from '../../shared/core/outfit'

export const SAVED_SLOTS = 5
export const NAME_LENGTH = 24

// What a saved slot keeps: the outfit of one universe and the colour asked for.
export interface Look {
  outfit: Outfit
  color: string | null
}

export interface SavedOutfit {
  name: string
  dress: Look
}

export type Shelf = (SavedOutfit | null)[]

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null

const readSlot = (raw: unknown, index: number, universe: Universe): SavedOutfit | null => {
  if (!isRecord(raw) || !isRecord(raw.dress)) return null
  const fallback = READY_MADE[universe][0]
  const name = typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim().slice(0, NAME_LENGTH) : `#${index + 1}`
  return { name, dress: { outfit: sanitizeOutfit(raw.dress.outfit, fallback, universe), color: sanitizeColor(raw.dress.color) } }
}

// Always as many slots as offered, whatever an older version or a hand edit left on the device.
export const readShelf = (raw: unknown, universe: Universe = 'historical'): Shelf =>
  Array.from({ length: SAVED_SLOTS }, (_, index) => readSlot(Array.isArray(raw) ? raw[index] : null, index, universe))

export const keep = (shelf: Shelf, index: number, slot: SavedOutfit | null): Shelf => shelf.map((kept, i) => (i === index ? slot : kept))
