import { useEffect, useState } from 'react'
import { useI18n } from '../../i18n/language'
import type { Action, GhostChatView, PlayerInfo, Prediction } from '../../shared/core/types'
import { Chat } from '../meeting/Chat'
import { OthersPredictions } from './OthersPredictions'
import { PredictionField } from './PredictionField'
import './GhostPanel.css'

interface Props {
  chat: GhostChatView
  roster: PlayerInfo[]
  selfId: string
  predictions: Record<string, Prediction>
  // Waiting players only read the predictions.
  canPredict: boolean
  open: boolean
  onToggle: (open: boolean) => void
  onAct: (action: Action) => void
}

export const GhostPanel = ({ chat, roster, selfId, predictions, canPredict, open, onToggle, onAct }: Props) => {
  const { t } = useI18n()
  const [seen, setSeen] = useState(chat.total)
  const unread = open ? 0 : chat.total - seen

  useEffect(() => {
    if (open) setSeen(chat.total)
  }, [open, chat.total])

  return (
    <aside className="ghost-panel" data-open={open || undefined}>
      <button type="button" aria-expanded={open} onClick={() => onToggle(!open)}>
        👻 {t.ghostPanel}
        {unread > 0 && (
          <span className="ghost-unread" title={t.unreadMessages(unread)} aria-label={t.unreadMessages(unread)}>
            {unread}
          </span>
        )}
      </button>
      {open && (
        <div className="ghost-panel-body">
          {canPredict && (
            <>
              <PredictionField about="victim" roster={roster} prediction={predictions[selfId]} onAct={onAct} />
              <PredictionField about="ejected" roster={roster} prediction={predictions[selfId]} onAct={onAct} />
            </>
          )}
          <OthersPredictions predictions={predictions} roster={roster} selfId={selfId} />
          <Chat
            entries={chat.lines}
            roster={roster}
            ghost
            canSayNoIdea={false}
            autoFocus={false}
            onSend={(text) => onAct({ kind: 'chat', text })}
            onNoIdea={() => {}}
          />
        </div>
      )}
    </aside>
  )
}
