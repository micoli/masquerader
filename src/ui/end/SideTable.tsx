import type { CSSProperties } from 'react'
import { useI18n } from '../../i18n/language'
import type { PlayerSummary, Role } from '../../shared/core/types'
import { Confetti } from './Confetti'
import { StatIcon } from './StatIcon'
import { SummaryRow } from './SummaryRow'
import { COLUMNS } from './stats'

interface Props {
  role: Role
  won: boolean
  players: PlayerSummary[]
  everyone: PlayerSummary[]
  selfId: string
  firstOrder: number
}

export const SideTable = ({ role, won, players, everyone, selfId, firstOrder }: Props) => {
  const { t } = useI18n()

  return (
    <section className={`side ${role}${won ? ' won' : ''}`}>
      {won && <Confetti />}
      <h3>
        {role === 'crewmate' ? t.crewmates : t.impostors}
        <small>{won ? t.victory : t.defeat}</small>
      </h3>
      <ol style={{ '--columns': COLUMNS[role].length } as CSSProperties}>
        <li className="summary-head" aria-hidden>
          <span />
          <span>{t.roundStats.fate}</span>
          {COLUMNS[role].map((stat) => (
            <span key={stat} title={t.roundStats[stat]}>
              <StatIcon stat={stat} />
            </span>
          ))}
        </li>
        {players.map((player, index) => (
          <SummaryRow
            key={player.id}
            player={player}
            killer={everyone.find((candidate) => candidate.id === player.killer)}
            self={player.id === selfId}
            order={firstOrder + index}
          />
        ))}
      </ol>
    </section>
  )
}
