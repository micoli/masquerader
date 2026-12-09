import { useEffect, useRef, useState } from 'react'
import type { Snapshot } from '../../shared/core/types'
import { cuesBetween } from './cues'
import { play } from './sound'

export interface DeathNotice {
  count: number
  // The player was already dead when the session started, so they did not see the kill.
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
    if (!before) {
      if (snapshot.phase === 'playing' && !snapshot.alive) setDeath(({ count }) => ({ count: count + 1, ghost: true }))
      return
    }
    const cues = cuesBetween(before, snapshot)
    if (cues.includes('death')) setDeath(({ count }) => ({ count: count + 1, ghost: false }))
    if (audible) cues.forEach(play)
  }, [snapshot, audible])

  return death
}
