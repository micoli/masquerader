import type { Role, ScoreLine, ScoreLines } from '../core/types'

const DECAY_SECONDS = 600
const MIN_TASK_VALUE = 0.5

const CAPS = {
  tasks: 50,
  votes: 24,
  reports: 12,
  exposures: 4,
  kills: 60,
  sabotages: 20,
  vents: 10,
  seals: 20,
  cures: 15,
  victory: 10,
}

const WORTH = { votes: 8, reports: 6, exposures: 2, sabotages: 5, vents: 2, seals: 2, cures: 3 }

// A task step is worth less the later it is done in the round.
export const taskValue = (seconds: number): number => Math.max(MIN_TASK_VALUE, 1 - ((1 - MIN_TASK_VALUE) * seconds) / DECAY_SECONDS)

export interface Tally {
  role: Role
  taskPoints: number
  taskBudget: number
  rightVotes: number
  reports: number
  rightContradictions: number
  kills: number
  sabotages: number
  vents: number
  seals: number
  cures: number
  crewmates: number
  won: boolean
}

const capped = (line: ScoreLine, value: number): number => Math.round(Math.min(CAPS[line], value))

export const scoreLines = (tally: Tally): ScoreLines => {
  const victory = tally.won ? { victory: CAPS.victory } : {}
  const seals = tally.seals ? { seals: capped('seals', tally.seals * WORTH.seals) } : {}
  const cures = tally.cures ? { cures: capped('cures', tally.cures * WORTH.cures) } : {}
  if (tally.role === 'impostor') {
    return {
      kills: capped('kills', tally.crewmates ? (tally.kills * CAPS.kills) / tally.crewmates : 0),
      sabotages: capped('sabotages', tally.sabotages * WORTH.sabotages),
      vents: capped('vents', tally.vents * WORTH.vents),
      ...seals,
      ...cures,
      ...victory,
    }
  }
  return {
    tasks: capped('tasks', tally.taskBudget ? (tally.taskPoints * CAPS.tasks) / tally.taskBudget : 0),
    votes: capped('votes', tally.rightVotes * WORTH.votes),
    reports: capped('reports', tally.reports * WORTH.reports),
    exposures: capped('exposures', tally.rightContradictions * WORTH.exposures),
    ...seals,
    ...cures,
    ...victory,
  }
}

export const totalOf = (lines: ScoreLines): number => Object.values(lines).reduce((sum, value) => sum + value, 0)
