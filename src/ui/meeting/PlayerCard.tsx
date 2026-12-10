import type { ReactNode } from 'react'
import { useI18n } from '../../i18n/language'
import type { MeetingView, PlayerInfo } from '../../shared/core/types'
import { Portrait } from '../common/Portrait'

interface Props {
  player: PlayerInfo
  meeting: MeetingView
  isSelf: boolean
  interactive: boolean
  open: boolean
  onClick: () => void
  children?: ReactNode
}

export const PlayerCard = ({ player, meeting, isSelf, interactive, open, onClick, children }: Props) => {
  const { t } = useI18n()
  const counts = meeting.remarksAbout[player.id] ?? {}
  const accusations = (counts.sawKill ?? 0) + (counts.sawVent ?? 0)
  const classes = [
    'player-card',
    player.dead && 'dead',
    meeting.ownVote === player.id && 'voted-for',
    accusations > 0 && 'accused',
  ]

  return (
    <li className={classes.filter(Boolean).join(' ')}>
      <button type="button" className="card-button" disabled={!interactive} aria-expanded={open} onClick={onClick}>
        <span className="card-name">
          <Portrait outfit={player.outfit} color={player.color} />
          {player.name}
          {isSelf && <small>({t.you})</small>}
        </span>
        <span className="card-badges">
          {meeting.caller === player.id && <em>{meeting.body ? t.reported : t.rangBell}</em>}
          {meeting.body === player.id && <em className="victim">{t.victim}</em>}
          {accusations > 0 && (
            <b className="count accusation" title={t.accusations}>
              👁 {accusations}
            </b>
          )}
          {!!counts.suspect && (
            <b className="count" title={t.suspicions}>
              ? {counts.suspect}
            </b>
          )}
          {!!counts.nearBody && (
            <b className="count" title={t.seenNearBody}>
              ⌖ {counts.nearBody}
            </b>
          )}
          {!!counts.contradiction && (
            <b className="count" title={t.contradictions}>
              ✗ {counts.contradiction}
            </b>
          )}
          {meeting.voted.includes(player.id) && <i className="has-voted" title={t.hasVoted}>✓</i>}
        </span>
      </button>
      {children}
    </li>
  )
}
