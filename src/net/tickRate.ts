export const TICK_RATES = [10, 15, 20, 25, 30] as const

export type TickRate = (typeof TICK_RATES)[number]

export const DEFAULT_TICK_RATE: TickRate = 20

const KEY = 'hostTickRate'

const storage = (): Storage | null => (typeof localStorage === 'undefined' ? null : localStorage)

const listeners = new Set<(rate: TickRate) => void>()

// The sessions hosting on this device follow the rate at once.
export const onTickRateChange = (listener: (rate: TickRate) => void): (() => void) => {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

export const saveTickRate = (rate: TickRate) => {
  try {
    storage()?.setItem(KEY, String(rate))
  } catch {
    // The rate still applies to this visit when the device refuses to keep it.
  }
  listeners.forEach((listener) => listener(rate))
}

export const loadTickRate = (): TickRate => {
  const saved = Number(storage()?.getItem(KEY))
  return TICK_RATES.find((rate) => rate === saved) ?? DEFAULT_TICK_RATE
}
