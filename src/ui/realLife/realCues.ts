import type { RealSnapshot } from '../../shared/realLife/types'
import type { Cue } from '../audio/cues'

// The sounds of the phones. Nothing about a kill: it would point at the killer.
export const realCuesBetween = (before: RealSnapshot, after: RealSnapshot): Cue[] => {
  if (before.phase !== after.phase) {
    if (after.phase === 'gathering') return ['meeting']
    return after.phase === 'reveal' ? ['start'] : []
  }
  if (!before.meeting?.result && after.meeting?.result) return ['ejection']
  return before.meeting?.stage === 'discussion' && after.meeting?.stage === 'voting' ? ['voting'] : []
}
