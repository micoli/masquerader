import { useState } from 'react'
import { useI18n } from '../../i18n/language'
import { QUICK_REMARKS } from '../../shared/rules/meeting'
import type { PlayerInfo, Remark } from '../../shared/core/types'
import { PlayerTag } from '../hud/PlayerTag'

interface Props {
  roster: PlayerInfo[]
  selfId: string
  onRemark: (remark: Remark, about: string | null) => void
}

const BLANK = '…'

export const QuickRemarks = ({ roster, selfId, onRemark }: Props) => {
  const { t } = useI18n()
  const [picking, setPicking] = useState<Remark | null>(null)
  const living = roster.filter((player) => !player.dead && !player.waiting && player.id !== selfId)

  const label = (remark: Remark) => (remark === 'noIdea' ? t.noIdea : t[remark](BLANK))

  const choose = (remark: Remark) => {
    if (remark === 'noIdea') return onRemark(remark, null)
    setPicking(remark)
  }

  const pick = (about: string) => {
    if (!picking) return
    onRemark(picking, about)
    setPicking(null)
  }

  if (picking) {
    return (
      <div className="quick-remarks" role="group" aria-label={label(picking)}>
        <span>{t.pickPlayer}</span>
        {living.map((player) => (
          <button key={player.id} type="button" onClick={() => pick(player.id)}>
            <PlayerTag player={player} />
          </button>
        ))}
        <button type="button" aria-label={t.close} onClick={() => setPicking(null)}>
          ✕
        </button>
      </div>
    )
  }

  return (
    <div className="quick-remarks">
      {QUICK_REMARKS.map((remark) => (
        <button key={remark} type="button" onClick={() => choose(remark)}>
          {label(remark)}
        </button>
      ))}
    </div>
  )
}
