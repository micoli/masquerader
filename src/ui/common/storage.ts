const NAME_KEY = 'playerName'
const TOKEN_KEY = 'playerToken'

export const savePlayerName = (name: string) => localStorage.setItem(NAME_KEY, name)

export const loadPlayerName = (): string => {
  const saved = localStorage.getItem(NAME_KEY)?.trim()
  if (saved) return saved
  const name = `Guest-${crypto.getRandomValues(new Uint16Array(1))[0] % 1000}`
  savePlayerName(name)
  return name
}

// Per tab, so that a reload takes the same place back while two tabs stay two players.
export const loadPlayerToken = (): string => {
  const saved = sessionStorage.getItem(TOKEN_KEY)
  if (saved) return saved
  const token = Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')
  sessionStorage.setItem(TOKEN_KEY, token)
  return token
}

const VOICE_KEY = 'voiceChat'

export const loadVoiceChat = (): boolean => localStorage.getItem(VOICE_KEY) === 'true'

export const saveVoiceChat = (enabled: boolean) => localStorage.setItem(VOICE_KEY, String(enabled))

const VOICE_MODE_KEY = 'voiceMode'

export type VoiceMode = 'free' | 'push'

export const loadVoiceMode = (): VoiceMode => (localStorage.getItem(VOICE_MODE_KEY) === 'push' ? 'push' : 'free')

export const saveVoiceMode = (mode: VoiceMode) => localStorage.setItem(VOICE_MODE_KEY, mode)
