import { useI18n } from '../../i18n/language'
import type { MeetingView, Tagged } from '../../shared/core/types'
import { PlayerTag } from '../hud/PlayerTag'

const HURRY_SECONDS = 15

interface Props {
  roster: Tagged[]
  meeting: Pick<MeetingView, 'stage' | 'seconds' | 'voted' | 'ownVote'>
}

export const VoteStatus = ({ roster, meeting }: Props) => {
  const { t } = useI18n()
  if (meeting.stage !== 'voting') return null
  const voters = roster.filter((player) => !player.dead && !player.waiting)
  const missing = voters.filter((player) => !meeting.voted.includes(player.id))
  const done = meeting.ownVote !== undefined
  const hurry = missing.length > 0 && meeting.seconds <= HURRY_SECONDS

  return (
    <div className="vote-status" data-done={done || undefined} data-hurry={hurry || undefined} role="status">
      <strong>{done ? t.voteDone(voters.length - missing.length, voters.length) : t.voteTodo}</strong>
      {hurry && <span>{t.voteHurry(missing.length)}</span>}
      {missing.length > 0 && (
        <span className="vote-missing">
          {t.voteWaitingFor} :{' '}
          {missing.map((player) => (
            <PlayerTag key={player.id} player={player} />
          ))}
        </span>
      )}
    </div>
  )
}
