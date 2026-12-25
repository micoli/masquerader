import { useI18n } from '../../i18n/language'
import type { RealPlayerInfo, RealSnapshot } from '../../shared/realLife/types'

interface Props {
  player: RealPlayerInfo
  snapshot: RealSnapshot
}

export const RealPlayerLine = ({ player, snapshot }: Props) => {
  const { t } = useI18n()
  const marks = [
    player.id === snapshot.selfId && t.you,
    player.id === snapshot.host && t.real.host,
    snapshot.phase === 'lobby' && (player.badge ? t.real.badge(player.badge) : t.real.noBadge),
    player.id === snapshot.successor && '👑',
    player.dead && snapshot.phase !== 'lobby' && t.real.ghostMark,
    !player.connected && t.real.away,
  ].filter(Boolean)

  return (
    <span className="real-player">
      <i style={{ background: player.color }} />
      <span className="player-name">{player.name}</span>
      <small title={player.id === snapshot.successor ? t.successor : undefined}>{marks.join(' · ')}</small>
    </span>
  )
}
