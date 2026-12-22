import { useEffect, useState } from 'react'
import { useI18n } from '../../i18n/language'
import type { Action, GhostChatView, PlayerInfo } from '../../shared/core/types'
import { Chat } from '../meeting/Chat'
import './GhostPanel.css'

interface Props {
  chat: GhostChatView
  roster: PlayerInfo[]
  open: boolean
  onToggle: (open: boolean) => void
  onAct: (action: Action) => void
}

export const GhostPanel = ({ chat, roster, open, onToggle, onAct }: Props) => {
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
