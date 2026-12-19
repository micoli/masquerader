import type { ReactNode } from 'react'
import { useI18n } from '../../i18n/language'
import type { MeetingView, PlayerInfo } from '../../shared/core/types'
import { Portrait } from '../common/Portrait'
import { ACCUSATION_ICON, REMARK_ICONS } from './remarkIcons'

interface Props {
  player: PlayerInfo
  meeting: MeetingView
  roster: PlayerInfo[]
  isSelf: boolean
  interactive: boolean
  open: boolean
  onClick: () => void
  children?: ReactNode
}

export const PlayerCard = ({ player, meeting, roster, isSelf, interactive, open, onClick, children }: Props) => {
  const { t } = useI18n()
  const counts = meeting.remarksAbout[player.id] ?? {}
  const ballot = meeting.ballots?.[player.id]
  const accusations = (counts.sawKill ?? 0) + (counts.sawVent ?? 0)
  const indicators = [
    { icon: ACCUSATION_ICON, value: accusations, title: t.accusations },
    { icon: REMARK_ICONS.suspect, value: counts.suspect ?? 0, title: t.suspicions },
    { icon: REMARK_ICONS.nearBody, value: counts.nearBody ?? 0, title: t.seenNearBody },
    { icon: REMARK_ICONS.contradiction, value: counts.contradiction ?? 0, title: t.contradictions },
  ]
  const classes = [
    'player-card',
    player.dead && 'dead',
    meeting.voted.includes(player.id) && 'has-voted',
    meeting.ownVote === player.id && 'voted-for',
    accusations > 0 && 'accused',
  ]

  return (
    <li className={classes.filter(Boolean).join(' ')}>
      <button
        type="button"
        className="card-button"
        disabled={!interactive}
        title={meeting.voted.includes(player.id) ? t.hasVoted : undefined}
        aria-expanded={open}
        onClick={onClick}
      >
        <span className="card-info">
          <span className="card-name">
            <Portrait outfit={player.outfit} color={player.color} />
            <span className="card-player" style={{ textDecorationColor: player.color }}>
              {player.name}
            </span>
            {isSelf && <small>({t.you})</small>}
          </span>
          <span className="card-badges">
            {meeting.ownVote === player.id && <em className="your-vote">{t.yourVote}</em>}
            {meeting.caller === player.id && <em>{meeting.body ? t.reported : t.rangBell}</em>}
            {meeting.body === player.id && <em className="victim">{t.victim}</em>}
            {meeting.muted.includes(player.id) && <em className="muted">{t.mutedBadge}</em>}
            {ballot !== undefined && (
              <em className="ballot">{ballot ? t.ballotFor(roster.find((p) => p.id === ballot)?.name ?? '?') : `→ ${t.skip}`}</em>
            )}
          </span>
        </span>
        <span className="card-counts">
          {indicators.map(({ icon, value, title }) => (
            <b key={icon} className="count" title={title} data-empty={value === 0 || undefined}>
              {icon} {value}
            </b>
          ))}
        </span>
        {interactive && (
          <span className="card-chevron" aria-hidden>
            ▾
          </span>
        )}
      </button>
      {children}
    </li>
  )
}
