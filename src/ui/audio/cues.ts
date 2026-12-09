import type { Snapshot } from '../../shared/core/types'

export type Cue = 'start' | 'death' | 'meeting' | 'ejection' | 'alarm' | 'task' | 'kill' | 'vent' | 'win' | 'defeat'

const stepsOf = (snapshot: Snapshot) => snapshot.tasks.reduce((sum, task) => sum + task.step, 0)
const ventedSelf = (snapshot: Snapshot) => !!snapshot.vent

export const cuesBetween = (before: Snapshot, after: Snapshot): Cue[] => {
  if (before.phase !== after.phase) {
    if (after.phase === 'meeting') return ['meeting']
    if (after.phase === 'ended') return [after.winner === after.role ? 'win' : 'defeat']
    return before.phase === 'lobby' && after.phase === 'playing' ? ['start'] : []
  }
  if (after.phase === 'meeting') return !before.meeting?.result && after.meeting?.result ? ['ejection'] : []
  if (after.phase !== 'playing') return []
  const cues: Cue[] = []
  if (before.alive && !after.alive) cues.push('death')
  if (!before.sabotage && after.sabotage) cues.push('alarm')
  if (stepsOf(after) > stepsOf(before) && after.role === 'crewmate') cues.push('task')
  // The kill cooldown only jumps back up when the player has just killed.
  if (before.actions.kill && after.actions.killCooldown > before.actions.killCooldown) cues.push('kill')
  if (ventedSelf(before) !== ventedSelf(after)) cues.push('vent')
  return cues
}
