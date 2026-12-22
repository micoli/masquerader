const KEY = 'lastGame'
const MAX_AGE_MS = 3 * 60 * 60 * 1000

interface LastGame {
  path: string
  savedAt: number
}

const isInstalled = () => matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches

export const lastGamePath = (saved: string | null, now: number): string | null => {
  if (!saved) return null
  try {
    const { path, savedAt } = JSON.parse(saved) as LastGame
    return now - savedAt < MAX_AGE_MS ? path : null
  } catch {
    return null
  }
}

export const saveLastGame = () => {
  const game: LastGame = { path: location.pathname + location.search, savedAt: Date.now() }
  localStorage.setItem(KEY, JSON.stringify(game))
}

export const forgetLastGame = () => localStorage.removeItem(KEY)

// iOS closes installed apps left in the background, then reopens them on the home screen instead of the game.
export const restoreLastGame = () => {
  if (!isInstalled() || location.pathname !== import.meta.env.BASE_URL) return
  const path = lastGamePath(localStorage.getItem(KEY), Date.now())
  if (path) history.replaceState(null, '', path)
}
