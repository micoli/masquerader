import { useRef } from 'react'

export const useCooldownRatio = (cooldown: number) => {
  const total = useRef(0)
  if (cooldown === 0) {
    total.current = 0
    return 0
  }
  total.current = Math.max(total.current, cooldown)
  return cooldown / total.current
}
