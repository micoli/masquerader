import { DEFAULT_REAL_SETTINGS, type RealSettings, sanitizeRealSettings } from '../shared/realLife/settings'

const KEY = 'realHostSettings'

const storage = (): Storage | null => (typeof localStorage === 'undefined' ? null : localStorage)

export const saveRealSettings = (settings: RealSettings) => storage()?.setItem(KEY, JSON.stringify(settings))

export const loadRealSettings = (): RealSettings => {
  try {
    const saved = JSON.parse(storage()?.getItem(KEY) ?? 'null')
    if (typeof saved !== 'object' || !saved) return DEFAULT_REAL_SETTINGS
    return sanitizeRealSettings(DEFAULT_REAL_SETTINGS, saved)
  } catch {
    return DEFAULT_REAL_SETTINGS
  }
}
