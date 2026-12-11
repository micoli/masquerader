import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useI18n } from '../../i18n/language'
import type { PlayerInfo, Spot } from '../../shared/core/types'
import { SpotSelect } from './SpotSelect'

interface Props {
  spots: Spot[]
  here: Spot
  companions: PlayerInfo[]
  onSend: (spot: Spot, companion: string | null) => void
  onClose: () => void
}

export const AlibiDialog = ({ spots, here, companions, onSend, onClose }: Props) => {
  const { t } = useI18n()
  const ref = useRef<HTMLDialogElement>(null)
  const [spot, setSpot] = useState(here)
  const [companion, setCompanion] = useState('')

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal()
  }, [])

  const send = (event: FormEvent) => {
    event.preventDefault()
    onSend(spot, companion || null)
    onClose()
  }

  return (
    <dialog
      ref={ref}
      className="invite-dialog alibi-dialog"
      aria-label={t.giveAlibi}
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <form className="alibi-form" onSubmit={send}>
        <SpotSelect label={t.alibiPlace} spots={spots} value={spot} onChange={(next) => next && setSpot(next)} />
        <label>
          {t.alibiCompanion}
          <select value={companion} onChange={(event) => setCompanion(event.target.value)}>
            <option value="">{t.nobody}</option>
            {companions.map((player) => (
              <option key={player.id} value={player.id}>
                {player.name}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="primary">
          {t.send}
        </button>
        <button type="button" onClick={onClose}>
          {t.close}
        </button>
      </form>
    </dialog>
  )
}
