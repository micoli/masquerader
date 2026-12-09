import { useI18n } from '../../i18n/language'
import type { Action, MeetingView, Snapshot } from '../../shared/core/types'
import { Chat } from './Chat'
import { PlayerTag } from '../hud/PlayerTag'
import { VoteResultView } from './VoteResultView'

interface Props {
  snapshot: Snapshot
  meeting: MeetingView
  onAct: (action: Action) => void
}

export const MeetingPanel = ({ snapshot, meeting, onAct }: Props) => {
  const { t } = useI18n()
  const { roster, alive, selfId } = snapshot
  const canVote = alive && meeting.stage === 'voting' && meeting.ownVote === undefined

  return (
    <div className="meeting">
      <header>
        <h2>{meeting.body ? t.bodyReported : t.emergencyCalled}</h2>
        <span>
          {t.by} <PlayerTag player={roster.find((p) => p.id === meeting.caller)} />
        </span>
        {meeting.stage !== 'result' && (
          <strong>
            {t[meeting.stage]} : {meeting.seconds}s
          </strong>
        )}
      </header>
      {meeting.result ? (
        <VoteResultView result={meeting.result} roster={roster} />
      ) : (
        <ul className="ballot">
          {roster
            .filter((p) => !p.waiting)
            .map((player) => (
              <li key={player.id} className={player.dead ? 'dead' : undefined}>
                <PlayerTag player={player} />
                {player.id === selfId && <small>({t.you})</small>}
                {meeting.voted.includes(player.id) && <small>✓ {t.hasVoted}</small>}
                {canVote && !player.dead && (
                  <button onClick={() => onAct({ kind: 'vote', target: player.id })}>{t.vote}</button>
                )}
                {meeting.ownVote === player.id && <small>←</small>}
              </li>
            ))}
        </ul>
      )}
      {canVote && <button onClick={() => onAct({ kind: 'vote', target: null })}>{t.skip}</button>}
      <Chat
        entries={meeting.chat}
        roster={roster}
        selfId={selfId}
        onSend={(text) => onAct({ kind: 'chat', text })}
        onRemark={(remark, about) => onAct({ kind: 'remark', remark, about })}
      />
    </div>
  )
}
