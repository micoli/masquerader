import { useI18n } from '../../i18n/language'
import type { RoundSummary, Winner } from '../../shared/core/types'
import { formatDuration } from './stats'

interface Props {
  winner: Winner
  summary: RoundSummary
  won: boolean | undefined
}

export const EndHeader = ({ winner, summary, won }: Props) => {
  const { t } = useI18n()

  return (
    <header className={`end-header ${winner}`}>
      {won !== undefined && <p className={won ? 'outcome won' : 'outcome lost'}>{won ? t.victory : t.defeat}</p>}
      <h2>{{ crewmate: t.crewWins, impostor: t.impostorsWin, jester: t.jesterWins, nobody: t.nobodyWins }[winner]}</h2>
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
