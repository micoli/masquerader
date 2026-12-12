import { useEffect, useRef, useState } from 'react'
import type { Snapshot } from '../../shared/core/types'
import { cuesBetween, deathNoticeBetween } from './cues'
import { play } from './sound'

export interface DeathNotice {
  count: number
  // The player was already dead when play resumed, so they are told they are a ghost rather than killed again.
  ghost: boolean
}

// Plays the sounds of what just happened and counts the deaths of this player.
export const useCues = (snapshot: Snapshot | null, audible: boolean) => {
  const previous = useRef<Snapshot | null>(null)
  const [death, setDeath] = useState<DeathNotice>({ count: 0, ghost: false })

  useEffect(() => {
    const before = previous.current
    previous.current = snapshot
    if (!snapshot) return
    const notice = deathNoticeBetween(before, snapshot)
    if (notice) setDeath(({ count }) => ({ count: count + 1, ghost: notice === 'ghost' }))
    if (before && audible) cuesBetween(before, snapshot).forEach(play)
  }, [snapshot, audible])

  return death
}
