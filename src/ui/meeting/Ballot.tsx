import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../../i18n/language'
import type { Action, MeetingView, PlayerInfo, Spot } from '../../shared/core/types'
import { CardMenu } from './CardMenu'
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
  const root = useRef<HTMLDivElement>(null)
  const canVote = alive && meeting.stage === 'voting' && meeting.ownVote === undefined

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
  }

  const interactive = (player: PlayerInfo) => alive && !player.dead && player.id !== selfId

  return (
    <div className="ballot" ref={root}>
      <ul>
        {roster
          .filter((player) => !player.waiting)
          .map((player) => (
            <PlayerCard
              key={player.id}
              player={player}
              meeting={meeting}
              isSelf={player.id === selfId}
              interactive={interactive(player)}
              open={menuFor === player.id}
              onClick={() => setMenuFor(menuFor === player.id ? null : player.id)}
            >
              {menuFor === player.id && (
                <CardMenu
                  player={player}
                  canVote={canVote}
                  said={meeting.said}
                  spots={spots}
                  onVote={() => vote(player.id)}
                  onRemark={(remark, spot) => {
                    onAct({ kind: 'remark', remark, about: player.id, spot })
                    setMenuFor(null)
                  }}
                />
              )}
            </PlayerCard>
          ))}
        <li className={meeting.ownVote === null ? 'player-card skip voted-for' : 'player-card skip'}>
          <button type="button" className="card-button" disabled={!canVote} onClick={() => vote(null)}>
            {t.skip}
          </button>
        </li>
      </ul>
    </div>
  )
}
