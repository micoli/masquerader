import { DEFAULT_SETTINGS, type Settings, sanitize } from '../shared/core/settings'

const KEY = 'hostSettings'

const storage = (): Storage | null => (typeof localStorage === 'undefined' ? null : localStorage)

export const saveHostSettings = (settings: Settings) => storage()?.setItem(KEY, JSON.stringify(settings))

export const loadHostSettings = (): Settings => {
  try {
    const saved = JSON.parse(storage()?.getItem(KEY) ?? 'null')
    if (typeof saved !== 'object' || !saved) return DEFAULT_SETTINGS
    return sanitize(DEFAULT_SETTINGS, saved)
  } catch {
    return DEFAULT_SETTINGS
  }
}
