import { useCallback, useState } from 'react'

const read = <T>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key)
    return raw === null ? fallback : { ...fallback, ...JSON.parse(raw) }
  } catch {
    return fallback
  }
}

export const useStoredState = <T extends object>(key: string, fallback: T) => {
  const [value, setValue] = useState<T>(() => read(key, fallback))

  const patch = useCallback(
    (changes: Partial<T>) =>
      setValue((current) => {
        const next = { ...current, ...changes }
        try {
          localStorage.setItem(key, JSON.stringify(next))
        } catch {
          // storage full or unavailable: the layout just stops persisting
        }
        return next
      }),
    [key],
  )

  return [value, patch] as const
}
