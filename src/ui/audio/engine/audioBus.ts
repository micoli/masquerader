import { Howler } from 'howler'

export type Bus = 'music' | 'ambience' | 'sfx'

const MUTE_KEY = 'muted'

const DEFAULT_VOLUME: Record<Bus, number> = {
  music: 0.4,
  ambience: 0.5,
  sfx: 0.8,
}

const volumeKey = (bus: Bus) => `volume-${bus}`

const DUCKED_FACTOR = 0.35

let ducked = false

const listeners = new Set<() => void>()

const notify = () => listeners.forEach((listener) => listener())

export const isMuted = () => localStorage.getItem(MUTE_KEY) === 'true'

export const setMuted = (muted: boolean) => {
  localStorage.setItem(MUTE_KEY, String(muted))
  Howler.mute(muted)
  notify()
}

export const busVolume = (bus: Bus): number => {
  const stored = Number(localStorage.getItem(volumeKey(bus)))
  return localStorage.getItem(volumeKey(bus)) === null || Number.isNaN(stored) ? DEFAULT_VOLUME[bus] : stored
}

export const setBusVolume = (bus: Bus, volume: number) => {
  localStorage.setItem(volumeKey(bus), String(Math.min(1, Math.max(0, volume))))
  notify()
}

const enabledKey = (bus: Bus) => `enabled-${bus}`

const enabledCache = new Map<Bus, boolean>()

export const isBusEnabled = (bus: Bus): boolean => {
  const cached = enabledCache.get(bus)
  if (cached !== undefined) return cached
  const enabled = typeof localStorage === 'undefined' || localStorage.getItem(enabledKey(bus)) !== 'false'
  enabledCache.set(bus, enabled)
  return enabled
}

// A disabled bus stays silent whatever its volume, ducking or fades.
export const setBusEnabled = (bus: Bus, enabled: boolean) => {
  enabledCache.set(bus, enabled)
  localStorage.setItem(enabledKey(bus), String(enabled))
  notify()
}

// Music and ambience step back while someone speaks so the voice stays clear.
export const setDucked = (next: boolean) => {
  if (next === ducked) return
  ducked = next
  notify()
}

export const playbackVolume = (bus: Bus): number => {
  if (!isBusEnabled(bus)) return 0
  return ducked && bus !== 'sfx' ? busVolume(bus) * DUCKED_FACTOR : busVolume(bus)
}

// Lets the directors re-apply the volume of their sounds when the player moves a slider or mutes.
export const onBusChange = (listener: () => void) => {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

if (typeof window !== 'undefined') Howler.mute(isMuted())
