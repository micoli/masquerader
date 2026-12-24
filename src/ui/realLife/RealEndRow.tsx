import { useI18n } from '../../i18n/language'
import type { PlayerSummary } from '../../shared/core/types'
import { type StatKey, statValue } from '../end/stats'

interface Props {
  player: PlayerSummary
  killer?: string
}

const STATS: Record<PlayerSummary['role'], StatKey[]> = {
  crewmate: ['tasks', 'rightVotes'],
  impostor: ['kills', 'sabotages'],
}

export const RealEndRow = ({ player, killer }: Props) => {
  const { t } = useI18n()
  const { name, color, special, lover, won, fate, role, score } = player
  const marks = [special && t.roles[special].name, lover && t.lovers.name].filter(Boolean)
  const stats = STATS[role].map((stat) => `${t.roundStats[stat]} : ${statValue(stat, player)}`)

  return (
    <li className="real-end-row">
      <span className="real-player">
        <i style={{ background: color }} />
        <span className="player-name">{name}</span>
        {marks.length > 0 && <small>{marks.join(' · ')}</small>}
        {won && <b title={t.winnerMark}>★</b>}
      </span>
      <strong>{t.real.score(score)}</strong>
      <small>
        {t.fates[fate]}
        {killer && ` (${t.killedBy(killer)})`} · {stats.join(' · ')}
      </small>
    </li>
  )
}
