import type { PlayerSummary, Role } from '../../shared/core/types'

export type StatKey = 'survival' | 'distance' | 'meetings' | 'tasks' | 'rightVotes' | 'votes' | 'kills' | 'sabotages' | 'vents'

export const COLUMNS: Record<Role, StatKey[]> = {
  crewmate: ['tasks', 'rightVotes', 'meetings', 'survival', 'distance'],
  impostor: ['kills', 'sabotages', 'vents', 'votes', 'meetings', 'survival', 'distance'],
}

export const formatDuration = (seconds: number): string => {
  const whole = Math.floor(seconds)
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`
}

export const statValue = (key: StatKey, player: PlayerSummary): string => {
  if (key === 'survival') return formatDuration(player.survival)
  if (key === 'distance') return `${Math.round(player.distance)} m`
  if (key === 'rightVotes') return `${player.rightVotes}/${player.votes}`
  if (key === 'tasks') return `${player.steps}/${player.totalSteps}`
  return String(player[key])
}
