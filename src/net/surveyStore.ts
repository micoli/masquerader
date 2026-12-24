import { type Survey, sanitizeSurvey } from '../shared/realLife/survey'

const KEY = 'realLifeSurvey'

const storage = (): Storage | null => (typeof localStorage === 'undefined' ? null : localStorage)

export const saveSurvey = (survey: Survey) => storage()?.setItem(KEY, JSON.stringify(survey))

// The house of the last evening, whoever surveyed it.
export const loadSurvey = (): Survey => {
  try {
    return sanitizeSurvey(JSON.parse(storage()?.getItem(KEY) ?? 'null'))
  } catch {
    return {}
  }
}
