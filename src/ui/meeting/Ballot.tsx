import { useEffect, useRef, useState } from 'react'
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
  horror: boolean
  picking: boolean
  canVote: boolean
  onPickingChange: (picking: boolean) => void
  onAct: (action: Action) => void
}

export const Ballot = ({ roster, selfId, alive, meeting, spots, horror, picking, canVote, onPickingChange, onAct }: Props) => {
  const [menuFor, setMenuFor] = useState<string | null>(null)
  const [confirming, setConfirming] = useState<string | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const choosing = picking && canVote

  useEffect(() => {
    if (picking) setMenuFor(null)
  }, [picking])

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
    onPickingChange(false)
    setConfirming(null)
  }

  const choose = (id: string) => {
    if (choosing) return setConfirming(id)
    setMenuFor(menuFor === id ? null : id)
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

  return (
    <div className="ballot" ref={root}>
      <BallotHint roster={roster} alive={alive} meeting={meeting} picking={choosing} />
      <ul className={choosing ? 'choosing' : undefined}>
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
                horror={horror}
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
