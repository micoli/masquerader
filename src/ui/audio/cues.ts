import type { Snapshot } from '../../shared/core/types'

export type Cue =
  'start' | 'death' | 'meeting' | 'voting' | 'ejection' | 'alarm' | 'task' | 'kill' | 'vent' | 'win' | 'defeat' | 'doors' | 'repaired'

const stepsOf = (snapshot: Snapshot) => snapshot.tasks.reduce((sum, task) => sum + task.step, 0)
const ventedSelf = (snapshot: Snapshot) => !!snapshot.vent

const wonBy = (snapshot: Snapshot): boolean =>
  snapshot.summary?.players.find((player) => player.id === snapshot.selfId)?.won ?? snapshot.winner === snapshot.role

const meetingCue = (before: Snapshot, after: Snapshot): Cue[] => {
  if (!before.meeting?.result && after.meeting?.result) return ['ejection']
  return before.meeting?.stage !== 'voting' && after.meeting?.stage === 'voting' ? ['voting'] : []
}

export const cuesBetween = (before: Snapshot, after: Snapshot): Cue[] => {
  if (before.phase !== after.phase) {
    if (after.phase === 'meeting') return ['meeting']
    if (after.phase === 'ended') return [wonBy(after) ? 'win' : 'defeat']
    return before.phase === 'lobby' && after.phase === 'playing' ? ['start'] : []
  }
  if (after.phase === 'meeting') return meetingCue(before, after)
  if (after.phase !== 'playing') return []
  const cues: Cue[] = []
  if (before.alive && !after.alive) cues.push('death')
  if (!before.sabotage && after.sabotage) cues.push('alarm')
  if (before.sabotage && !after.sabotage) cues.push('repaired')
  if (!before.doors && after.doors) cues.push('doors')
  if (stepsOf(after) > stepsOf(before) && after.role === 'crewmate') cues.push('task')
  // The kill cooldown only jumps back up when the player has just killed.
  if (before.actions.kill && after.actions.killCooldown > before.actions.killCooldown) cues.push('kill')
  if (ventedSelf(before) !== ventedSelf(after)) cues.push('vent')
  return cues
}

export type DeathMessage = 'killed' | 'ghost'

// A dead player sees their murder once; coming back to play after a meeting or on joining, they are told they are a ghost.
export const deathNoticeBetween = (before: Snapshot | null, after: Snapshot): DeathMessage | null => {
  if (after.phase !== 'playing' || after.alive) return null
  if (before?.phase !== 'playing') return 'ghost'
  return before.alive ? 'killed' : null
}
