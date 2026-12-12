import { useEffect, useState } from 'react'
import { formatElapsed } from './elapsed'

export const useElapsed = (since: number | undefined): string => {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (since === undefined) return
    setNow(Date.now())
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [since])

  return formatElapsed(now - (since ?? now))
}
