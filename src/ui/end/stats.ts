import type { PlayerSummary, Role, ScoreLine, ScoreLines } from '../../shared/core/types'

export type StatKey =
  | 'score'
  | 'survival'
  | 'distance'
  | 'meetings'
  | 'tasks'
  | 'rightVotes'
  | 'votes'
  | 'kills'
  | 'sabotages'
  | 'vents'
  | 'falseAlibis'
  | 'rightContradictions'

export const COLUMNS: Record<Role, StatKey[]> = {
  crewmate: ['score', 'tasks', 'rightVotes', 'rightContradictions', 'meetings', 'survival', 'distance'],
  impostor: ['score', 'kills', 'sabotages', 'vents', 'falseAlibis', 'votes', 'meetings', 'survival', 'distance'],
}

export const formatDuration = (seconds: number): string => {
  const whole = Math.floor(seconds)
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`
}

export const statValue = (key: StatKey, player: PlayerSummary): string => {
  if (key === 'survival') return formatDuration(player.survival)
  if (key === 'distance') return `${Math.round(player.distance)} m`
  if (key === 'score') return String(player.score)
  if (key === 'rightVotes') return `${player.rightVotes}/${player.votes}`
  if (key === 'tasks') return `${player.steps}/${player.totalSteps}`
  return String(player[key])
}

export const scoreBreakdown = (lines: ScoreLines, labels: Record<ScoreLine, string>): string =>
  (Object.entries(lines) as [ScoreLine, number][]).map(([line, value]) => `${labels[line]}: ${value}`).join('\n')
