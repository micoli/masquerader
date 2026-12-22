import { useEffect, useRef } from 'react'
import type { Snapshot } from '../../shared/core/types'
import { playSfx } from './engine/sfxPlayer'
import { stepsDue } from './footsteps'

export const useFootsteps = (snapshot: Snapshot | null, audible: boolean) => {
  const lastStep = useRef(new Map<string, number>())

  useEffect(() => {
    if (!snapshot || !audible || snapshot.phase !== 'playing') return
    const { players, selfId, viewpoint } = snapshot
    for (const { gain } of stepsDue(players, selfId, lastStep.current, performance.now(), viewpoint)) playSfx('step', gain)
  }, [snapshot, audible])
}
