import { useEffect, useRef, useState } from 'react'
import type { Phase, Snapshot } from '../../shared/core/types'

// The role card opens when a round starts, and again on request.
export const useRoleReveal = (snapshot: Snapshot | null) => {
  const [open, setOpen] = useState(false)
  const before = useRef<Phase | null>(null)
  const phase = snapshot?.phase ?? null
  const hasCard = !!snapshot?.special || !!snapshot?.lover

  useEffect(() => {
    if (before.current === 'lobby' && phase === 'playing' && hasCard) setOpen(true)
    if (phase !== 'playing' && phase !== 'meeting') setOpen(false)
    before.current = phase
  }, [phase, hasCard])

  return { open, show: () => setOpen(true), hide: () => setOpen(false) }
}
