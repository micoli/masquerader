const KEY = 'netDebug'
const CHANGED = 'netDebugChanged'

export const loadNetDebug = (): boolean => {
  try {
    return localStorage.getItem(KEY) === 'true'
  } catch {
    return false
  }
}

export const saveNetDebug = (enabled: boolean): void => {
  try {
    localStorage.setItem(KEY, String(enabled))
  } catch {
    // The choice then only lasts until the page is reloaded.
  }
  dispatchEvent(new Event(CHANGED))
}

export const subscribeNetDebug = (listener: () => void): (() => void) => {
  addEventListener(CHANGED, listener)
  return () => removeEventListener(CHANGED, listener)
}
