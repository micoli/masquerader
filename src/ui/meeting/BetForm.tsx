import { useState } from 'react'
import { useI18n } from '../../i18n/language'
import type { PlayerInfo } from '../../shared/core/types'

interface Props {
  roster: PlayerInfo[]
  selfId: string
  placed: boolean
  onBet: (target: string | null) => void
}

export const BetForm = ({ roster, selfId, placed, onBet }: Props) => {
  const { t } = useI18n()
  const [target, setTarget] = useState('')
  const candidates = roster.filter((p) => !p.dead && !p.waiting && p.id !== selfId)

  if (placed) return <p className="bet-form">{t.betPlaced}</p>

  return (
    <form
      className="bet-form"
      onSubmit={(event) => {
        event.preventDefault()
        onBet(target || null)
      }}
    >
      <label>
        <span>
          <i className="ready-dot" aria-hidden /> {t.betTitle}
        </span>
        <select value={target} onChange={(event) => setTarget(event.target.value)}>
          <option value="">{t.betNobody}</option>
          {candidates.map((player) => (
            <option key={player.id} value={player.id}>
              {player.name}
            </option>
          ))}
        </select>
      </label>
      <button>{t.betPlace}</button>
    </form>
  )
}
