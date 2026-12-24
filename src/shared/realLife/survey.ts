import type { TaskKind } from '../core/types'
import { budgetOf, canReach, worth } from '../rules/taskDifficulty'
import { REAL_LIFE_KINDS } from '../rules/taskKinds'
import type { TaskTemplate } from '../rules/tasks'
import { STATION_IDS } from './codes'

export const STATION_USES = ['task', 'emergency', 'boilerA', 'boilerB', 'communications'] as const

export type StationUse = (typeof STATION_USES)[number]

export type SurveyedStation = { room: string } & ({ use: 'task'; task: TaskKind } | { use: Exclude<StationUse, 'task'> })

// What each station code of the house stands for, by identifier of the code.
export type Survey = Record<string, SurveyedStation>

export type SurveyIssue = 'emergency' | 'tasks'
export type SurveyWarning = 'crowded' | 'loneDelivery'

export interface Mechanics {
  boiler: boolean
  communications: boolean
}

export const ROOM_LENGTH = 24

export const sanitizeStation = (value: unknown): SurveyedStation | null => {
  if (typeof value !== 'object' || value === null) return null
  const { room, use, task } = value as Record<string, unknown>
  const name = typeof room === 'string' ? room.trim().slice(0, ROOM_LENGTH) : ''
  const known = STATION_USES.find((candidate) => candidate === use)
  if (!name || !known) return null
  if (known !== 'task') return { room: name, use: known }
  const kind = REAL_LIFE_KINDS.find((candidate) => candidate === task)
  return kind ? { room: name, use: known, task: kind } : null
}

// Only a task can have several codes: giving another use to a code takes it from the one that had it.
export const surveyed = (survey: Survey, station: string, entry: SurveyedStation): Survey => {
  const others = Object.entries(survey).filter(([id, { use }]) => id !== station && (use === 'task' || use !== entry.use))
  return { ...Object.fromEntries(others), [station]: entry }
}

export const sanitizeSurvey = (value: unknown): Survey => {
  if (typeof value !== 'object' || value === null) return {}
  return Object.entries(value).reduce<Survey>((survey, [id, entry]) => {
    const known = STATION_IDS.includes(id) && sanitizeStation(entry)
    return known ? surveyed(survey, id, known) : survey
  }, {})
}

export const stationFor = (survey: Survey, use: StationUse): SurveyedStation | undefined =>
  Object.values(survey).find((station) => station.use === use)

const codesOf = (survey: Survey, kind: TaskKind): string[] =>
  STATION_IDS.filter((id) => {
    const station = survey[id]
    return station?.use === 'task' && station.task === kind
  })

// A delivery goes from one of its codes to the next one, the last going back to the first.
const deliveries = (codes: string[]): TaskTemplate<string>[] => {
  if (codes.length < 2) return []
  return codes.flatMap((code, index) => (index % 2 ? [] : [{ kind: 'delivery', stations: [code, codes[(index + 1) % codes.length]!] }]))
}

// The tasks a house offers, each made of the codes to scan one after the other.
export const templatesOf = (survey: Survey): TaskTemplate<string>[] =>
  REAL_LIFE_KINDS.flatMap((kind) => {
    const codes = codesOf(survey, kind)
    return kind === 'delivery' ? deliveries(codes) : codes.map((code) => ({ kind, stations: [code] }))
  })

export const mechanicsOf = (survey: Survey): Mechanics => ({
  boiler: !!stationFor(survey, 'boilerA') && !!stationFor(survey, 'boilerB'),
  communications: !!stationFor(survey, 'communications'),
})

// What makes a round impossible in this house.
export const surveyIssues = (survey: Survey, taskCount: number): SurveyIssue[] => {
  const issues: SurveyIssue[] = []
  if (!stationFor(survey, 'emergency')) issues.push('emergency')
  if (!canReach(templatesOf(survey).map(worth), budgetOf(taskCount))) issues.push('tasks')
  return issues
}

export const surveyWarnings = (survey: Survey, players: number): SurveyWarning[] => {
  const warnings: SurveyWarning[] = []
  const tasks = Object.values(survey).filter(({ use }) => use === 'task').length
  if (tasks && tasks < players) warnings.push('crowded')
  if (codesOf(survey, 'delivery').length === 1) warnings.push('loneDelivery')
  return warnings
}
