import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../../i18n/language'
import type { Building } from '../../shared/building/building'
import type { Action, MeetingView, PlayerInfo, PowerView, Prediction, Spot } from '../../shared/core/types'
import type { SpecialRole } from '../../shared/roles/roles'
import { PredictionField } from '../ghost/PredictionField'
import { PlayerTag } from '../hud/PlayerTag'
import { AlibiForm } from './AlibiForm'
import { Ballot } from './Ballot'
import { BetForm } from './BetForm'
import { Chat } from './Chat'
import { ForgeForm } from './ForgeForm'
import { MeetingTimer } from './MeetingTimer'
import { MinimapToggle } from './MinimapToggle'
import { PhaseBanner } from './PhaseBanner'
import { SkipButton } from './SkipButton'
import { VoteBar } from './VoteBar'
import { VoteResultView } from './VoteResultView'
import { VoteStatus } from './VoteStatus'
import './MeetingPanel.css'

interface Props {
  roster: PlayerInfo[]
  selfId: string
  alive: boolean
  meeting: MeetingView
  active: boolean
  collapsible: boolean
  building: Building | undefined
  spots: Spot[]
  here: Spot | null
  special: SpecialRole | null
  power: PowerView | null
  // For a ghost only.
  predictions?: Record<string, Prediction> | null
  onAct: (action: Action) => void
}

type Tab = 'vote' | 'discussion'

const REMINDER_SECONDS = 10

const finePointer = () => window.matchMedia('(pointer: fine)').matches

export const MeetingPanel = ({
  roster,
  selfId,
  alive,
  meeting,
  active,
  collapsible,
  building,
  spots,
  here,
  special,
  power,
  predictions,
  onAct,
}: Props) => {
  const { t } = useI18n()
  const [tab, setTab] = useState<Tab>(meeting.stage === 'discussion' ? 'discussion' : 'vote')
  const [autoFocus] = useState(() => active && finePointer())
  const last = meeting.chat.at(-1)
  const lastSeen = last ? JSON.stringify(last) : ''
  const [seen, setSeen] = useState(lastSeen)
  const [picking, setPicking] = useState(false)
  const [voteNow, setVoteNow] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const previousStage = useRef(meeting.stage)
  const unread = tab === 'vote' && lastSeen !== seen
  const saidNoIdea = meeting.said.some((entry) => entry.remark === 'noIdea')
  const alibiGiven = meeting.said.some((entry) => entry.remark === 'alibi')
  const canVote = alive && meeting.stage === 'voting' && meeting.ownVote === undefined
  const choosing = picking && canVote
  const canBet = special === 'gambler' && alive && meeting.stage === 'voting' && meeting.ownVote === undefined
  const canSkip = alive && meeting.stage === 'discussion' && meeting.skip.total > 0
  const companions = roster.filter((player) => player.id !== selfId && !player.dead && !player.waiting)

  useEffect(() => {
    if (tab === 'discussion') setSeen(lastSeen)
  }, [tab, lastSeen])

  useEffect(() => {
    const changed = previousStage.current !== meeting.stage
    previousStage.current = meeting.stage
    if (!changed) return
    setCollapsed(false)
    if (meeting.stage !== 'voting') return
    setTab('vote')
    setVoteNow(true)
    const timeout = setTimeout(() => setVoteNow(false), 4000)
    return () => clearTimeout(timeout)
  }, [meeting.stage])

  const pick = () => {
    setTab('vote')
    setPicking(!choosing)
  }

  const skipVote = () => {
    onAct({ kind: 'vote', target: null })
    setPicking(false)
  }

  return (
    <>
      {!collapsed && <div className="meeting-veil" />}
      <div className="meeting" data-tab={tab} data-collapsed={collapsed || undefined}>
        <header>
          <h2>{meeting.body ? t.bodyReported : t.emergencyCalled}</h2>
          <span>
            {t.by} <PlayerTag player={roster.find((p) => p.id === meeting.caller)} />
          </span>
          <MeetingTimer
            stage={meeting.stage}
            seconds={meeting.seconds}
            reminder={canVote && meeting.seconds <= REMINDER_SECONDS ? t.voteReminder : undefined}
          >
            {canSkip && <SkipButton skip={meeting.skip} onSkip={() => onAct({ kind: 'skipDiscussion' })} />}
          </MeetingTimer>
          {collapsible && (
            <button
              type="button"
              className="meeting-collapse"
              aria-expanded={!collapsed}
              aria-label={collapsed ? t.expandMeeting : t.collapseMeeting}
              title={collapsed ? t.expandMeeting : t.collapseMeeting}
              onClick={() => setCollapsed(!collapsed)}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
                <path d="m6 15 6-6 6 6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}
        </header>
        <PhaseBanner stage={meeting.stage} voteNow={voteNow} />
        <nav className="meeting-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={tab === 'vote'} onClick={() => setTab('vote')}>
            {t.playersTab}
            {tab === 'discussion' && canVote && <i className="unread urgent" aria-label={t.voteTodo} />}
          </button>
          <button type="button" role="tab" aria-selected={tab === 'discussion'} onClick={() => setTab('discussion')}>
            {t.discussion}
            {unread && <i className="unread" aria-label={t.newMessages} />}
          </button>
        </nav>
        <section className="meeting-board">
          {predictions && !meeting.result && (
            <PredictionField
              about="ejected"
              roster={roster}
              prediction={predictions[selfId]}
              locked={meeting.stage !== 'discussion'}
              onAct={onAct}
            />
          )}
          {meeting.result ? (
            <VoteResultView result={meeting.result} roster={roster} />
          ) : (
            <Ballot
              roster={roster}
              selfId={selfId}
              alive={alive}
              meeting={meeting}
              spots={spots}
              horror={building?.universe === 'horror'}
              picking={choosing}
              canVote={canVote}
              onPickingChange={setPicking}
              onAct={onAct}
            />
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
          {alive && !meeting.result && (
            <AlibiForm
              used={alibiGiven}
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
        {alive && !meeting.result && (
          <footer className="meeting-actions" data-stage={meeting.stage}>
            <VoteBar
              ownVote={meeting.ownVote}
              stage={meeting.stage}
              canVote={canVote}
              choosing={choosing}
              onPick={pick}
              onSkip={skipVote}
            />
            <VoteStatus roster={roster} meeting={meeting} />
          </footer>
        )}
      </div>
    </>
  )
}
