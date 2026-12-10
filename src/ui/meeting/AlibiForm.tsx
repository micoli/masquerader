import { useState, type FormEvent } from 'react'
import { useI18n } from '../../i18n/language'
import type { PlayerInfo, Spot } from '../../shared/core/types'
import { SpotSelect } from './SpotSelect'

interface Props {
  spots: Spot[]
  here: Spot
  companions: PlayerInfo[]
  onSend: (spot: Spot, companion: string | null) => void
}

export const AlibiForm = ({ spots, here, companions, onSend }: Props) => {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const [spot, setSpot] = useState(here)
  const [companion, setCompanion] = useState('')

  if (!open) {
    return (
      <button type="button" className="alibi-open" onClick={() => setOpen(true)}>
        {t.giveAlibi}
      </button>
    )
  }

  const send = (event: FormEvent) => {
    event.preventDefault()
    onSend(spot, companion || null)
  }

  return (
    <form className="alibi-form" onSubmit={send}>
      <SpotSelect label={t.alibiPlace} spots={spots} value={spot} onChange={setSpot} />
      <label>
        {t.alibiCompanion}
        <select value={companion} onChange={(e) => setCompanion(e.target.value)}>
          <option value="">{t.nobody}</option>
          {companions.map((player) => (
            <option key={player.id} value={player.id}>
              {player.name}
            </option>
          ))}
        </select>
      </label>
      <button>{t.send}</button>
    </form>
  )
}
