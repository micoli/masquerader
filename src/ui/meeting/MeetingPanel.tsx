import { useEffect, useState } from 'react'
import { useI18n } from '../../i18n/language'
import type { Action, MeetingView, PlayerInfo } from '../../shared/core/types'
import { Ballot } from './Ballot'
import { Chat } from './Chat'
import { PlayerTag } from '../hud/PlayerTag'
import { VoteResultView } from './VoteResultView'
import './MeetingPanel.css'

interface Props {
  roster: PlayerInfo[]
  selfId: string
  alive: boolean
  meeting: MeetingView
  active: boolean
  onAct: (action: Action) => void
}

type Tab = 'vote' | 'discussion'

const finePointer = () => window.matchMedia('(pointer: fine)').matches

export const MeetingPanel = ({ roster, selfId, alive, meeting, active, onAct }: Props) => {
  const { t } = useI18n()
  const [tab, setTab] = useState<Tab>('vote')
  const [autoFocus] = useState(() => active && finePointer())
  const last = meeting.chat.at(-1)
  const lastSeen = last ? JSON.stringify(last) : ''
  const [seen, setSeen] = useState(lastSeen)
  const unread = tab === 'vote' && lastSeen !== seen
  const saidNoIdea = meeting.said.some((entry) => entry.remark === 'noIdea')

  useEffect(() => {
    if (tab === 'discussion') setSeen(lastSeen)
  }, [tab, lastSeen])

  const timer = {
    discussion: t.voteIn,
    voting: t.voting,
    result: t.resumeIn,
  }[meeting.stage]

  return (
    <div className="meeting" data-tab={tab}>
      <header>
        <h2>{meeting.body ? t.bodyReported : t.emergencyCalled}</h2>
        <span>
          {t.by} <PlayerTag player={roster.find((p) => p.id === meeting.caller)} />
        </span>
        <strong className={`timer ${meeting.stage}`}>
          {timer} : {meeting.seconds}s
        </strong>
      </header>
      <nav className="meeting-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'vote'} onClick={() => setTab('vote')}>
          {t.vote}
        </button>
        <button type="button" role="tab" aria-selected={tab === 'discussion'} onClick={() => setTab('discussion')}>
          {t.discussion}
          {unread && <i className="unread" aria-label={t.newMessages} />}
        </button>
      </nav>
      <section className="meeting-board">
        {meeting.result ? (
          <VoteResultView result={meeting.result} roster={roster} />
        ) : (
          <Ballot roster={roster} selfId={selfId} alive={alive} meeting={meeting} onAct={onAct} />
        )}
      </section>
      <Chat
        entries={meeting.chat}
        roster={roster}
        ghost={!alive}
        canSayNoIdea={!saidNoIdea}
        autoFocus={autoFocus}
        onSend={(text) => onAct({ kind: 'chat', text })}
        onNoIdea={() => onAct({ kind: 'remark', remark: 'noIdea', about: null })}
      />
    </div>
  )
}
