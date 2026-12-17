import { type Dress, READY_MADE_OUTFITS, sanitizeColor, sanitizeOutfit } from '../../shared/core/outfit'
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
  const saved = readJson(DRESS_KEY) as Partial<Dress> | null
  const readyMade = Object.values(READY_MADE_OUTFITS)
  const fallback = readyMade[Math.floor(Math.random() * readyMade.length)]
  const dress = { outfit: sanitizeOutfit(saved?.outfit, fallback), color: sanitizeColor(saved?.color) }
  if (!saved) saveDress(dress)
  return dress
}

const SHELF_KEY = 'savedOutfits'

export const loadShelf = (): Shelf => readShelf(readJson(SHELF_KEY))

export const saveShelf = (shelf: Shelf) => localStorage.setItem(SHELF_KEY, JSON.stringify(shelf))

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
