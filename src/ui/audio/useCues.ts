import { useEffect, useRef, useState } from 'react'
import type { Snapshot } from '../../shared/core/types'
import { cuesBetween } from './cues'
import { play } from './sound'

// Plays the sounds of what just happened and counts the deaths of this player.
export const useCues = (snapshot: Snapshot | null, audible: boolean) => {
  const previous = useRef<Snapshot | null>(null)
  const [deaths, setDeaths] = useState(0)

  useEffect(() => {
    const before = previous.current
    previous.current = snapshot
    if (!before || !snapshot) return
    const cues = cuesBetween(before, snapshot)
    if (cues.includes('death')) setDeaths((count) => count + 1)
    if (audible) cues.forEach(play)
  }, [snapshot, audible])

  return deaths
}
