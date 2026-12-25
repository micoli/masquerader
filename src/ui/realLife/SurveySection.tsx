import { useI18n } from '../../i18n/language'
import type { RealSnapshot } from '../../shared/realLife/types'

interface Props {
  snapshot: RealSnapshot
  onNameSurveyor?: (id: string) => void
  onSurvey: () => void
}

export const SurveySection = ({ snapshot, onNameSurveyor, onSurvey }: Props) => {
  const { t } = useI18n()
  const { roster, surveyor, selfId, survey, mechanics, blockers, warnings } = snapshot
  const stations = Object.values(survey ?? {})
  const tasks = stations.filter(({ use }) => use === 'task').length
  const notes = [
    !surveyor && !!onNameSurveyor && !stations.length && t.real.nameSurveyor,
    blockers.includes('emergency') && t.real.missingEmergency,
    blockers.includes('tasks') && t.real.missingTasks,
    warnings.includes('crowded') && t.real.crowded,
    warnings.includes('loneDelivery') && t.real.loneDelivery,
    stations.length > 0 && !mechanics.boiler && t.real.noBoiler,
    stations.length > 0 && !mechanics.communications && t.real.noCommunications,
  ].filter((note) => note !== false)

  return (
    <section className="real-section">
      <h3>{t.real.survey}</h3>
      <p>{t.real.surveyTally(stations.length, tasks)}</p>
      {notes.length > 0 && (
        <ul className="real-notes">
          {notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      )}
      {onNameSurveyor && (
        <label>
          {t.real.surveyor}
          <select value={surveyor ?? ''} onChange={(event) => onNameSurveyor(event.target.value)}>
            {!surveyor && <option value="">—</option>}
            {roster
              .filter(({ id, connected }) => connected || id === surveyor)
              .map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
          </select>
        </label>
      )}
      {surveyor === selfId && (
        <button type="button" onClick={onSurvey}>
          {stations.length ? t.real.surveyEdit : t.real.surveyStart}
        </button>
      )}
    </section>
  )
}
