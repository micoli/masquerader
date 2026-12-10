import { READY_MADE_OUTFITS, sanitizeColor, sanitizeOutfit, type Dress } from '../../shared/core/outfit'

const NAME_KEY = 'playerName'
const tokenKey = (code: string) => `playerToken:${code}`

export const savePlayerName = (name: string) => localStorage.setItem(NAME_KEY, name)

export const loadPlayerName = (): string => {
  const saved = localStorage.getItem(NAME_KEY)?.trim()
  if (saved) return saved
  const name = `Guest-${crypto.getRandomValues(new Uint16Array(1))[0] % 1000}`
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

const DRESS_KEY = 'dress'

export const saveDress = (dress: Dress) => localStorage.setItem(DRESS_KEY, JSON.stringify(dress))

const readDress = (): unknown => {
  try {
    return JSON.parse(localStorage.getItem(DRESS_KEY) ?? 'null')
  } catch {
    return null
  }
}

// A first visit gets a ready-made outfit at random, kept from then on.
export const loadDress = (): Dress => {
  const saved = readDress() as Partial<Dress> | null
  const readyMade = Object.values(READY_MADE_OUTFITS)
  const fallback = readyMade[Math.floor(Math.random() * readyMade.length)]
  const dress = { outfit: sanitizeOutfit(saved?.outfit, fallback), color: sanitizeColor(saved?.color) }
  if (!saved) saveDress(dress)
  return dress
}
