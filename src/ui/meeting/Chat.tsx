import { useState, type FormEvent } from 'react'
import { useI18n } from '../../i18n/language'
import { CHAT_LENGTH } from '../../shared/core/config'
import type { ChatEntry, PlayerInfo, Remark } from '../../shared/core/types'
import { PlayerTag } from '../hud/PlayerTag'
import { QuickRemarks } from './QuickRemarks'

interface Props {
  entries: ChatEntry[]
  roster: PlayerInfo[]
  selfId: string
  onSend: (text: string) => void
  onRemark: (remark: Remark, about: string | null) => void
}

export const Chat = ({ entries, roster, selfId, onSend, onRemark }: Props) => {
  const { t } = useI18n()
  const [text, setText] = useState('')
  const find = (id: string | null) => roster.find((p) => p.id === id)

  const textOf = (entry: ChatEntry) => {
    if ('text' in entry) return entry.text
    if (entry.remark === 'noIdea') return t.noIdea
    return t[entry.remark](find(entry.about)?.name ?? '?')
  }

  const send = (event: FormEvent) => {
    event.preventDefault()
    if (!text.trim()) return
    onSend(text)
    setText('')
  }

  return (
    <div className="chat">
      <ol>
        {/* Reversed so that the newest message stays in view. */}
        {entries
          .map((entry, index) => (
            <li key={index}>
              <PlayerTag player={find(entry.from)} /> : {textOf(entry)}
            </li>
          ))
          .reverse()}
      </ol>
      <QuickRemarks roster={roster} selfId={selfId} onRemark={onRemark} />
      <form onSubmit={send}>
        <input type="text" aria-label={t.chat} value={text} maxLength={CHAT_LENGTH} onChange={(e) => setText(e.target.value)} />
        <button>{t.send}</button>
      </form>
    </div>
  )
}
