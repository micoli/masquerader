import { useI18n } from '../../i18n/language'
import type { PlayerInfo, Prediction } from '../../shared/core/types'
import { PlayerTag } from '../hud/PlayerTag'

interface Props {
  predictions: Record<string, Prediction>
  roster: PlayerInfo[]
  selfId: string
}

export const OthersPredictions = ({ predictions, roster, selfId }: Props) => {
  const { t } = useI18n()
  const others = Object.entries(predictions).filter(
    ([id, { victim, ejected }]) => id !== selfId && (victim !== undefined || ejected !== undefined),
  )
  const nameOf = (id: string) => roster.find((player) => player.id === id)?.name ?? '?'

  if (!others.length) return null

  return (
    <ul className="others-predictions">
      {others.map(([id, { victim, ejected }]) => (
        <li key={id}>
          <PlayerTag player={roster.find((player) => player.id === id)} />
          {victim !== undefined && <span title={t.predictVictim}>🔪 {nameOf(victim)}</span>}
          {ejected !== undefined && <span title={t.predictEjected}>🗳️ {ejected === null ? t.betNobody : nameOf(ejected)}</span>}
        </li>
      ))}
    </ul>
  )
}
