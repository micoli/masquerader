import { useI18n } from '../../i18n/language'
import type { Action, PlayerInfo, Prediction } from '../../shared/core/types'
import { sortRoster } from '../common/sortRoster'
import './Predictions.css'

interface Props {
  about: 'victim' | 'ejected'
  roster: PlayerInfo[]
  prediction: Prediction | undefined
  locked?: boolean
  onAct: (action: Action) => void
}

const NONE = ''
const NOBODY = '-'

const valueOf = (target: string | null | undefined) => {
  if (target === undefined) return NONE
  return target ?? NOBODY
}

export const PredictionField = ({ about, roster, prediction, locked, onAct }: Props) => {
  const { t } = useI18n()
  const candidates = sortRoster(roster.filter((player) => !player.dead && !player.waiting))

  const predict = (value: string) => {
    if (value === NONE) return onAct({ kind: 'predict', about })
    onAct({ kind: 'predict', about, target: value === NOBODY ? null : value })
  }

  return (
    <label className="prediction-field">
      <span>{about === 'victim' ? t.predictVictim : t.predictEjected}</span>
      <select
        value={valueOf(prediction?.[about])}
        disabled={locked}
        title={about === 'victim' ? t.predictVictimHint : t.predictEjectedHint}
        onChange={(event) => predict(event.target.value)}
      >
        <option value={NONE}>{t.predictNothing}</option>
        {about === 'ejected' && <option value={NOBODY}>{t.betNobody}</option>}
        {candidates.map((player) => (
          <option key={player.id} value={player.id}>
            {player.name}
          </option>
        ))}
      </select>
    </label>
  )
}
