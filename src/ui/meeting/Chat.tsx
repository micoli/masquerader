import { type FormEvent, type ReactNode, useState } from 'react'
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

  const send = (event: FormEvent) => {
    event.preventDefault()
    if (!text.trim()) return
    onSend(text)
    setText('')
  }

  return (
    <div className="chat">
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
      {children}
      <form onSubmit={send}>
        {!ghost && (
          <button type="button" className="no-idea" disabled={!canSayNoIdea} onClick={onNoIdea}>
            {t.noIdea}
          </button>
        )}
        <input
          type="text"
          aria-label={t.chat}
          value={text}
          maxLength={CHAT_LENGTH}
          autoFocus={autoFocus}
          onChange={(e) => setText(e.target.value)}
        />
        <button>{t.send}</button>
      </form>
    </div>
  )
}
