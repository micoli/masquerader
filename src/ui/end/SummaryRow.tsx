import type { CSSProperties } from 'react'
import { useI18n } from '../../i18n/language'
import type { PlayerSummary } from '../../shared/core/types'
import { Portrait } from '../common/Portrait'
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
      </span>
      <span className="summary-fate">
        <em>{t.fates[player.fate]}</em>
        {killer && <small>{t.killedBy(killer.name)}</small>}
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
