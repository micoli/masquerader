import type { RealSnapshot } from '../../shared/realLife/types'
import type { Cue } from '../audio/cues'

const hasWon = ({ outcome, selfId }: RealSnapshot): boolean => !!outcome?.summary.players.find(({ id }) => id === selfId)?.won

// The sounds of the phones. Nothing about a kill: it would point at the killer.
export const realCuesBetween = (before: RealSnapshot, after: RealSnapshot): Cue[] => {
  if (before.phase !== after.phase) {
    if (after.phase === 'gathering') return ['meeting']
    if (after.phase === 'ended') return [hasWon(after) ? 'win' : 'defeat']
    return after.phase === 'reveal' ? ['start'] : []
  }
  if (!before.meeting?.result && after.meeting?.result) return ['ejection']
  return before.meeting?.stage === 'discussion' && after.meeting?.stage === 'voting' ? ['voting'] : []
}
