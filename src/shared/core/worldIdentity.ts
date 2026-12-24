import { NAME_LENGTH } from './config'
import { COLORS, SILHOUETTES } from './identity'
import {
  botWardrobe,
  CAPES,
  type Dress,
  GLOVES,
  HATS,
  MASKS,
  type Outfit,
  sanitizeWardrobe,
  startingWardrobe,
  TINT_IDS,
  type Wardrobe,
} from './outfit'

export const cleanName = (name: unknown): string => String(name).trim().slice(0, NAME_LENGTH)

// The colour is the identity of a player: the preferred one if free, else the one already worn, else any free one.
export const pickColor = <P extends { color: string }>(players: P[], random: () => number, preferred: string | null, self?: P): string => {
  const used = new Set(players.filter((p) => p !== self).map((p) => p.color))
  if (preferred && !used.has(preferred)) return preferred
  if (self && !used.has(self.color)) return self.color
  const free = COLORS.filter((color) => !used.has(color))
  const options = free.length ? free : COLORS
  return options[Math.floor(random() * options.length)]!
}

// Outside the seeded random of the round: a new accessory must not change how bots play.
export const randomOutfit = (): Outfit => {
  const any = <T>(options: T[]) => options[Math.floor(Math.random() * options.length)]!
  const maybe = (options: string[]) => any<string | null>([null, ...options])
  return {
    silhouette: any(SILHOUETTES),
    mask: any(MASKS),
    hat: maybe(HATS),
    gloves: maybe(GLOVES),
    cape: maybe(CAPES),
    tints: { main: any(TINT_IDS), second: any(TINT_IDS) },
  }
}

export const wardrobeFor = (name: string, bot: boolean, dress?: Dress): Wardrobe => {
  const ofBot = bot ? botWardrobe(name) : null
  if (ofBot) return ofBot
  return sanitizeWardrobe(dress?.wardrobe, startingWardrobe(randomOutfit()))
}
