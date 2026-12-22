import type { CSSProperties } from 'react'
import { useI18n } from '../../i18n/language'
import type { PlayerSummary } from '../../shared/core/types'
import { Portrait } from '../common/Portrait'
import { RoleIcon } from '../roles/RoleIcon'
import { LOVERS } from '../roles/roleGlyphs'
import { StatIcon } from './StatIcon'
import { COLUMNS, scoreBreakdown, statValue } from './stats'

interface Props {
  player: PlayerSummary
  killer: PlayerSummary | undefined
  self: boolean
  order: number
}

export const SummaryRow = ({ player, killer, self, order }: Props) => {
  const { t } = useI18n()

  return (
    <li className={self ? 'summary-row self' : 'summary-row'} data-fate={player.fate} style={{ '--order': order } as CSSProperties}>
      <span className="summary-name">
        <Portrait outfit={player.outfit} color={player.color} />
        {player.name}
        {player.special && (
          <small className="summary-role" title={t.roles[player.special].name}>
            <RoleIcon glyph={player.special} size={14} /> {t.roles[player.special].name}
          </small>
        )}
        {player.lover && <RoleIcon glyph={LOVERS} size={14} />}
        {player.won && (
          <b className="winner-mark" title={t.winnerMark}>
            ★
          </b>
        )}
      </span>
      <span className="summary-fate">
        <em>{t.fates[player.fate]}</em>
        {killer && <small>{t.killedBy(killer.name)}</small>}
        {player.rightPredictions > 0 && <small title={t.rightPredictions(player.rightPredictions)}>🔮 {player.rightPredictions}</small>}
      </span>
      {COLUMNS[player.role].map((stat) => (
        <span
          key={stat}
          className="summary-stat"
          title={stat === 'score' ? scoreBreakdown(player.scoreLines, t.scoreLines) : t.roundStats[stat]}
        >
          <StatIcon stat={stat} />
          {statValue(stat, player)}
        </span>
      ))}
    </li>
  )
}
