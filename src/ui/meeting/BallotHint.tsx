import { useI18n } from '../../i18n/language'
import type { MeetingView, PlayerInfo } from '../../shared/core/types'

interface Props {
  roster: PlayerInfo[]
  alive: boolean
  meeting: MeetingView
  picking: boolean
}

export const BallotHint = ({ roster, alive, meeting, picking }: Props) => {
  const { t } = useI18n()
  const voters = roster.filter((player) => !player.dead && !player.waiting).length

  const text = () => {
    if (!alive) return t.hintGhost
    if (meeting.ownVote !== undefined) return t.hintVoted(meeting.voted.length, voters)
    if (picking) return t.hintPicking
    if (meeting.stage === 'voting') return t.hintVoting
    return t.hintDiscussion
  }

  return <p className={picking && alive ? 'ballot-hint picking' : 'ballot-hint'}>{text()}</p>
}
