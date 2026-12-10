import { useI18n } from '../../i18n/language'
import type { Role, RoundSummary } from '../../shared/core/types'
import { formatDuration } from './stats'

interface Props {
  winner: Role
  summary: RoundSummary
  selfRole: Role | undefined
}

export const EndHeader = ({ winner, summary, selfRole }: Props) => {
  const { t } = useI18n()

  return (
    <header className={`end-header ${winner}`}>
      {selfRole && <p className={selfRole === winner ? 'outcome won' : 'outcome lost'}>{selfRole === winner ? t.victory : t.defeat}</p>}
      <h2>{winner === 'crewmate' ? t.crewWins : t.impostorsWin}</h2>
      <p className="cause">{t.victoryCauses[summary.cause]}</p>
      <p className="round-facts">
        <span>{formatDuration(summary.duration)}</span>
        <span>
          {t.progress} {Math.round(summary.progress * 100)} %
        </span>
      </p>
    </header>
  )
}
