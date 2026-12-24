import type { Messages } from '../../i18n/fr'
import { stationCode } from '../../shared/realLife/codes'
import type { SurveyedStation } from '../../shared/realLife/survey'

export const stationName = ({ real }: Messages, id: string): string => {
  const code = stationCode(id)
  if (!code) return '?'
  return code.number ? real.scanStation(code.number) : real.stationMarks[code.mark]
}

export const stationUse = (t: Messages, station: SurveyedStation): string =>
  station.use === 'task' ? t.taskNames[station.task] : t.real.stationMarks[station.use]
