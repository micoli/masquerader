import { useEffect, useRef } from 'react'
import type { Snapshot } from '../../shared/core/types'
import { playSfx } from './engine/sfxPlayer'
import { stepsDue } from './footsteps'

export const useFootsteps = (snapshot: Snapshot | null, audible: boolean) => {
  const lastStep = useRef(new Map<string, number>())

  useEffect(() => {
    if (!snapshot || !audible || snapshot.phase !== 'playing') return
    for (const { gain } of stepsDue(snapshot.players, snapshot.selfId, lastStep.current, performance.now())) playSfx('step', gain)
  }, [snapshot, audible])
}
