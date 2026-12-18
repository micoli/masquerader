import type { Universe } from '../../shared/building/buildingSchema'
import { type Dress, READY_MADE_OUTFITS, sanitizeColor, sanitizeOutfit, sanitizeWardrobe, startingWardrobe } from '../../shared/core/outfit'
import { generatePlayerName } from '../../shared/core/playerName'
import { readShelf, type Shelf } from '../outfit/savedOutfits'

const NAME_KEY = 'playerName'
const tokenKey = (code: string) => `playerToken:${code}`

export const savePlayerName = (name: string) => localStorage.setItem(NAME_KEY, name)

export const loadPlayerName = (): string => {
  const saved = localStorage.getItem(NAME_KEY)?.trim()
  if (saved) return saved
  const name = generatePlayerName()
  savePlayerName(name)
  return name
}

export const savePlayerToken = (code: string, token: string) => localStorage.setItem(tokenKey(code), token)

// Per game and shared by the tabs of a browser: the last tab to join takes the place.
export const loadPlayerToken = (code: string): string => {
  const saved = localStorage.getItem(tokenKey(code))
  if (saved) return saved
  const token = Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')
  savePlayerToken(code, token)
  return token
}

const VOICE_KEY = 'voiceChat'

export const loadVoiceChat = (): boolean => localStorage.getItem(VOICE_KEY) === 'true'

export const saveVoiceChat = (enabled: boolean) => localStorage.setItem(VOICE_KEY, String(enabled))

const VOICE_MODE_KEY = 'voiceMode'

export type VoiceMode = 'free' | 'push'

export const loadVoiceMode = (): VoiceMode => (localStorage.getItem(VOICE_MODE_KEY) === 'push' ? 'push' : 'free')

export const saveVoiceMode = (mode: VoiceMode) => localStorage.setItem(VOICE_MODE_KEY, mode)

const HUD_ALIGN_KEY = 'hudAlign'

export type HudAlign = 'centered' | 'wide'

export const loadHudAlign = (): HudAlign => (localStorage.getItem(HUD_ALIGN_KEY) === 'wide' ? 'wide' : 'centered')

export const saveHudAlign = (align: HudAlign) => localStorage.setItem(HUD_ALIGN_KEY, align)

const DRESS_KEY = 'dress'

export const saveDress = (dress: Dress) => localStorage.setItem(DRESS_KEY, JSON.stringify(dress))

const readJson = (key: string): unknown => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null')
  } catch {
    return null
  }
}

// A first visit gets a ready-made outfit at random, kept from then on.
export const loadDress = (): Dress => {
  const saved = readJson(DRESS_KEY) as (Partial<Dress> & { outfit?: unknown }) | null
  const readyMade = Object.values(READY_MADE_OUTFITS)
  const fallback = readyMade[Math.floor(Math.random() * readyMade.length)]
  const historical = sanitizeOutfit(saved?.outfit, fallback)
  const wardrobe = sanitizeWardrobe(saved?.wardrobe, startingWardrobe(historical))
  const dress = { wardrobe: saved?.wardrobe ? wardrobe : { ...wardrobe, historical }, color: sanitizeColor(saved?.color) }
  if (!saved?.wardrobe) saveDress(dress)
  return dress
}

// The shelf of the historical universe keeps the key it had before universes existed.
const shelfKey = (universe: Universe) => (universe === 'historical' ? 'savedOutfits' : `savedOutfits:${universe}`)

export const loadShelf = (universe: Universe): Shelf => readShelf(readJson(shelfKey(universe)), universe)

export const saveShelf = (universe: Universe, shelf: Shelf) => localStorage.setItem(shelfKey(universe), JSON.stringify(shelf))

const taskHelpKey = (kind: string) => `taskHelpSeen:${kind}`

export const loadTaskHelpSeen = (kind: string): boolean => {
  try {
    return localStorage.getItem(taskHelpKey(kind)) === 'true'
  } catch {
    return false
  }
}

export const saveTaskHelpSeen = (kind: string) => {
  try {
    localStorage.setItem(taskHelpKey(kind), 'true')
  } catch {
    // The help then shows again next time.
  }
}
