import { useI18n } from '../../i18n/language'
import type { Note, PlayerInfo } from '../../shared/core/types'
import { PlayerTag } from './PlayerTag'

interface Props {
  note: Note
  roster: PlayerInfo[]
}

export const NoteLine = ({ note, roster }: Props) => {
  const { t } = useI18n()
  const nameOf = (id: string) => roster.find((p) => p.id === id)?.name ?? '?'

  if (note.kind === 'fortune')
    return (
      <li>
        {t.noteFortune(nameOf(note.a), nameOf(note.b), note.same)}
        {note.sick && ` ${t.noteSick(nameOf(note.a))}`}
      </li>
    )
  if (note.kind === 'warning') return <li>{t.noteWarning(nameOf(note.victim))}</li>
  if (note.kind === 'blackmail') return <li>{t.noteBlackmail(nameOf(note.target))}</li>
  if (note.kind === 'door') return <li>{t.noteDoor(t.rooms[note.room] ?? note.room, nameOf(note.player), note.enter, note.at)}</li>

  return (
    <li>
      <strong>{t.noteRegister}</strong>
      {note.rooms.length === 0 && <em> {t.noteRegisterEmpty}</em>}
      <ul>
        {note.rooms.map(({ room, players }) => (
          <li key={room}>
            {t.rooms[room] ?? room} :{' '}
            {players.map((id) => (
              <PlayerTag key={id} player={roster.find((p) => p.id === id)} />
            ))}
          </li>
        ))}
      </ul>
    </li>
  )
}
