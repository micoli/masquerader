import { type FormEvent, type KeyboardEvent, type ReactNode, useRef, useState } from 'react'
import { useI18n } from '../../i18n/language'
import { CHAT_LENGTH } from '../../shared/core/config'
import type { ChatLine, PlayerInfo } from '../../shared/core/types'
import { isAccusation } from '../../shared/rules/meeting'
import { PlayerTag } from '../hud/PlayerTag'
import { spotName } from '../hud/spotName'
import { REMARK_ICONS } from './remarkIcons'

interface Props {
  entries: ChatLine[]
  roster: PlayerInfo[]
  ghost: boolean
  canSayNoIdea: boolean
  autoFocus: boolean
  onSend: (text: string) => void
  onNoIdea: () => void
  // Shown above the first message.
  lead?: ReactNode
  children?: ReactNode
}

const continues = (entry: ChatLine, previous: ChatLine | undefined) => previous?.from === entry.from && previous.ghost === entry.ghost

export const Chat = ({ entries, roster, ghost, canSayNoIdea, autoFocus, onSend, onNoIdea, lead, children }: Props) => {
  const { t } = useI18n()
  const [text, setText] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const field = useRef<HTMLTextAreaElement>(null)
  const find = (id: string | null) => roster.find((p) => p.id === id)

  const textOf = (entry: ChatLine) => {
    if ('text' in entry) return entry.text
    if (entry.remark === 'noIdea') return t.noIdea
    const place = entry.spot ? spotName(t, entry.spot) : '?'
    if (entry.remark === 'alibi') return t.alibi(place, find(entry.about)?.name)
    if (entry.remark === 'contradiction')
      return entry.spot ? t.contradiction(find(entry.about)?.name ?? '?', place) : t.contradictionUnknown(find(entry.about)?.name ?? '?')
    return t[entry.remark](find(entry.about)?.name ?? '?')
  }

  const iconOf = (entry: ChatLine) => {
    const icon = 'remark' in entry ? REMARK_ICONS[entry.remark] : undefined
    return icon && `${icon} `
  }

  const classesOf = (entry: ChatLine, index: number) =>
    [
      continues(entry, entries[index - 1]) && 'continued',
      entry.ghost && 'ghost',
      'remark' in entry && isAccusation(entry.remark) && 'accusation',
    ]
      .filter(Boolean)
      .join(' ') || undefined

  const grow = () => {
    const element = field.current
    if (!element) return
    element.style.height = 'auto'
    element.style.height = `${element.scrollHeight}px`
  }

  const send = (event: FormEvent) => {
    event.preventDefault()
    if (!text.trim()) return
    onSend(text)
    setText('')
    if (field.current) field.current.style.height = ''
  }

  const submitOnEnter = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
    event.preventDefault()
    event.currentTarget.form?.requestSubmit()
  }

  return (
    <div className="chat" data-menu={menuOpen || undefined}>
      {ghost && <p className="ghost-note">{t.ghostChat}</p>}
      <ol>
        {/* Reversed so that the newest message stays in view. */}
        {entries
          .map((entry, index) => (
            <li key={index} className={classesOf(entry, index)}>
              {!continues(entry, entries[index - 1]) && <PlayerTag player={find(entry.from)} />}
              {'text' in entry ? (
                <span>{textOf(entry)}</span>
              ) : (
                <span className="chip">
                  {iconOf(entry)}
                  {textOf(entry)}
                </span>
              )}
            </li>
          ))
          .reverse()}
        {lead && <li className="lead">{lead}</li>}
      </ol>
      {(!ghost || children) && (
        <div className="chat-tools" onClick={(event) => (event.target as HTMLElement).closest('button') && setMenuOpen(false)}>
          {!ghost && (
            <button type="button" className="no-idea" disabled={!canSayNoIdea} onClick={onNoIdea}>
              {t.noIdea}
            </button>
          )}
          {children}
        </div>
      )}
      <form onSubmit={send}>
        <textarea
          ref={field}
          rows={1}
          aria-label={t.chat}
          value={text}
          maxLength={CHAT_LENGTH}
          autoFocus={autoFocus}
          onChange={(e) => setText(e.target.value)}
          onInput={grow}
          onKeyDown={submitOnEnter}
        />
        <button
          type="button"
          className="chat-menu-toggle"
          aria-expanded={menuOpen}
          aria-label={t.chatActions}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          ☰
        </button>
        <button className="send" aria-label={t.send}>
          <span className="send-label">{t.send}</span>
          <svg className="send-icon" viewBox="0 0 24 24" width="20" height="20" aria-hidden>
            <path
              d="M3 11.5 21 3l-5 18-4.5-6.5L3 11.5Zm8.5 3L21 3"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </form>
    </div>
  )
}
