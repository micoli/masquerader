import { useEffect, useRef } from 'react'
import type { RealSnapshot } from '../../shared/realLife/types'
import type { Cue } from '../audio/cues'
import { play } from '../audio/sound'
import { realCuesBetween } from './realCues'

// The phone may be in a pocket when a meeting is called.
const CALLS_MS = [0, 1500, 3000]
const PULSES = [400, 200, 400, 200, 800]

const LOUD: Cue[] = ['meeting', 'death', 'alarm']

const ring = (cue: Cue): void => {
  // Unknown to the iPhone, which only rings.
  navigator.vibrate?.(LOUD.includes(cue) ? PULSES : 200)
  if (cue !== 'meeting') return play(cue)
  CALLS_MS.forEach((delay) => setTimeout(() => play(cue), delay))
}

export const useRealCues = (snapshot: RealSnapshot | null): void => {
  const previous = useRef<RealSnapshot | null>(null)

  useEffect(() => {
    const before = previous.current
    previous.current = snapshot
    if (before && snapshot) realCuesBetween(before, snapshot).forEach(ring)
  }, [snapshot])
}
