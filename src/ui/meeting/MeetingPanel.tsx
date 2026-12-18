import { useEffect, useState } from 'react'
import { useI18n } from '../../i18n/language'
import type { Building } from '../../shared/building/building'
import type { Action, MeetingView, PlayerInfo, PowerView, Spot } from '../../shared/core/types'
import type { SpecialRole } from '../../shared/roles/roles'
import { PlayerTag } from '../hud/PlayerTag'
import { AlibiForm } from './AlibiForm'
import { Ballot } from './Ballot'
import { BetForm } from './BetForm'
import { Chat } from './Chat'
import { ForgeForm } from './ForgeForm'
import { MeetingTimer } from './MeetingTimer'
import { MinimapToggle } from './MinimapToggle'
import { SkipButton } from './SkipButton'
import { VoteResultView } from './VoteResultView'
import './MeetingPanel.css'

interface Props {
  roster: PlayerInfo[]
  selfId: string
  alive: boolean
  meeting: MeetingView
  active: boolean
  building: Building | undefined
  spots: Spot[]
  here: Spot | null
  special: SpecialRole | null
  power: PowerView | null
  onAct: (action: Action) => void
}

type Tab = 'vote' | 'discussion'

const finePointer = () => window.matchMedia('(pointer: fine)').matches

export const MeetingPanel = ({ roster, selfId, alive, meeting, active, building, spots, here, special, power, onAct }: Props) => {
  const { t } = useI18n()
  const [tab, setTab] = useState<Tab>('vote')
  const [autoFocus] = useState(() => active && finePointer())
  const last = meeting.chat.at(-1)
  const lastSeen = last ? JSON.stringify(last) : ''
  const [seen, setSeen] = useState(lastSeen)
  const unread = tab === 'vote' && lastSeen !== seen
  const saidNoIdea = meeting.said.some((entry) => entry.remark === 'noIdea')
  const canGiveAlibi = alive && !meeting.result && !meeting.said.some((entry) => entry.remark === 'alibi')
  const canBet = special === 'gambler' && alive && meeting.stage === 'voting' && meeting.ownVote === undefined
  const canSkip = alive && meeting.stage === 'discussion' && meeting.skip.total > 0
  const companions = roster.filter((player) => player.id !== selfId && !player.dead && !player.waiting)

  useEffect(() => {
    if (tab === 'discussion') setSeen(lastSeen)
  }, [tab, lastSeen])

  return (
    <>
      <div className="meeting-veil" />
      <div className="meeting" data-tab={tab}>
        <header>
          <h2>{meeting.body ? t.bodyReported : t.emergencyCalled}</h2>
          <span>
            {t.by} <PlayerTag player={roster.find((p) => p.id === meeting.caller)} />
          </span>
          <MeetingTimer stage={meeting.stage} seconds={meeting.seconds}>
            {canSkip && <SkipButton skip={meeting.skip} onSkip={() => onAct({ kind: 'skipDiscussion' })} />}
          </MeetingTimer>
        </header>
        <nav className="meeting-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={tab === 'vote'} onClick={() => setTab('vote')}>
            {t.playersTab}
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
            <Ballot roster={roster} selfId={selfId} alive={alive} meeting={meeting} spots={spots} onAct={onAct} />
          )}
        </section>
        <Chat
          entries={meeting.chat}
          roster={roster}
          ghost={!alive}
          canSayNoIdea={!saidNoIdea}
          lead={building && <MinimapToggle building={building} here={here} />}
          autoFocus={autoFocus}
          onSend={(text) => onAct({ kind: 'chat', text })}
          onNoIdea={() => onAct({ kind: 'remark', remark: 'noIdea', about: null })}
        >
          {canGiveAlibi && (
            <AlibiForm
              spots={spots}
              here={here ?? spots[0]!}
              companions={companions}
              onSend={(spot, companion) => onAct({ kind: 'remark', remark: 'alibi', about: companion, spot })}
            />
          )}
          {canBet && (
            <BetForm
              roster={roster}
              selfId={selfId}
              placed={meeting.bet !== undefined}
              onBet={(target) => onAct({ kind: 'bet', target })}
            />
          )}
          {special === 'falseWitness' && power?.ready && (
            <ForgeForm roster={roster} selfId={selfId} onForge={(target, about) => onAct({ kind: 'power', target, about })} />
          )}
        </Chat>
      </div>
    </>
  )
}
