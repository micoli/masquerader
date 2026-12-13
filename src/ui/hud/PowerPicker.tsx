import { useEffect } from 'react'
import { useI18n } from '../../i18n/language'
import { BUILDINGS } from '../../shared/building/building'
import type { Snapshot } from '../../shared/core/types'
import { PlayerTag } from './PlayerTag'

interface Props {
  snapshot: Snapshot
  kind: 'player' | 'room'
  onPick: (choice: string) => void
  onClose: () => void
}

export const PowerPicker = ({ snapshot, kind, onPick, onClose }: Props) => {
  const { t } = useI18n()
  const players = snapshot.roster.filter((p) => !p.dead && !p.waiting && p.id !== snapshot.selfId)
  const rooms = Object.keys(BUILDINGS[snapshot.building]?.rooms ?? {})

  useEffect(() => {
    const close = (event: KeyboardEvent) => event.key === 'Escape' && onClose()
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [onClose])

  return (
    <div className="power-picker" role="dialog" aria-label={kind === 'player' ? t.powerChoosePlayer : t.powerChooseRoom}>
      <h3>{kind === 'player' ? t.powerChoosePlayer : t.powerChooseRoom}</h3>
      <ul>
        {kind === 'player'
          ? players.map((player) => (
              <li key={player.id}>
                <button type="button" onClick={() => onPick(player.id)}>
                  <PlayerTag player={player} />
                </button>
              </li>
            ))
          : rooms.map((room) => (
              <li key={room}>
                <button type="button" onClick={() => onPick(room)}>
                  {t.rooms[room] ?? room}
                </button>
              </li>
            ))}
      </ul>
      <button type="button" onClick={onClose}>
        {t.cancel}
      </button>
    </div>
  )
}
