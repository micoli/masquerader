import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../../i18n/language'
import type { Action, MeetingView, PlayerInfo, Spot } from '../../shared/core/types'
import { BallotHint } from './BallotHint'
import { CardMenu } from './CardMenu'
import { ConfirmVoteDialog } from './ConfirmVoteDialog'
import { PlayerCard } from './PlayerCard'

interface Props {
  roster: PlayerInfo[]
  selfId: string
  alive: boolean
  meeting: MeetingView
  spots: Spot[]
  onAct: (action: Action) => void
}

export const Ballot = ({ roster, selfId, alive, meeting, spots, onAct }: Props) => {
  const { t } = useI18n()
  const [menuFor, setMenuFor] = useState<string | null>(null)
  const [picking, setPicking] = useState(false)
  const [confirming, setConfirming] = useState<string | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const canVote = alive && meeting.stage === 'voting' && meeting.ownVote === undefined
  const choosing = picking && canVote

  useEffect(() => {
    if (!menuFor) return
    const dismiss = (event: Event) => {
      if (event instanceof KeyboardEvent && event.key !== 'Escape') return
      if (event instanceof PointerEvent && root.current?.contains(event.target as Node)) return
      setMenuFor(null)
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('keydown', dismiss)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('keydown', dismiss)
    }
  }, [menuFor])

  const vote = (target: string | null) => {
    onAct({ kind: 'vote', target })
    setMenuFor(null)
    setPicking(false)
    setConfirming(null)
  }

  const choose = (id: string) => {
    if (choosing) return setConfirming(id)
    setMenuFor(menuFor === id ? null : id)
  }

  const startPicking = () => {
    setMenuFor(null)
    setPicking(!choosing)
  }

  const interactive = (player: PlayerInfo) => alive && !player.dead && player.id !== selfId

  const present = roster.filter((player) => !player.waiting)
  const self = present.find((player) => player.id === selfId)
  const others = present
    .filter((player) => player !== self)
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }))
  const confirmed = roster.find((player) => player.id === confirming)
  const ordered = self ? [self, ...others] : others
  const players = choosing ? ordered.filter((player) => player !== self && !player.dead) : ordered

  const voteRow = (
    <li className="vote-row">
      <button type="button" className="card-button primary" aria-pressed={choosing} disabled={!canVote} onClick={startPicking}>
        {choosing ? t.cancel : t.vote}
      </button>
      <button
        type="button"
        className={meeting.ownVote === null ? 'card-button skip-button voted-for' : 'card-button skip-button'}
        disabled={!canVote}
        onClick={() => vote(null)}
      >
        {t.skip}
      </button>
    </li>
  )

  return (
    <div className="ballot" ref={root}>
      <BallotHint roster={roster} alive={alive} meeting={meeting} picking={choosing} />
      <ul className={choosing ? 'choosing' : undefined}>
        {alive && voteRow}
        {players.map((player) => (
          <PlayerCard
            key={player.id}
            player={player}
            meeting={meeting}
            roster={roster}
            isSelf={player.id === selfId}
            interactive={interactive(player)}
            open={menuFor === player.id}
            onClick={() => choose(player.id)}
          >
            {menuFor === player.id && (
              <CardMenu
                player={player}
                said={meeting.said}
                spots={spots}
                onRemark={(remark, spot) => {
                  onAct({ kind: 'remark', remark, about: player.id, spot })
                  setMenuFor(null)
                }}
              />
            )}
          </PlayerCard>
        ))}
      </ul>
      {confirmed && <ConfirmVoteDialog player={confirmed} onConfirm={() => vote(confirmed.id)} onCancel={() => setConfirming(null)} />}
    </div>
  )
}
