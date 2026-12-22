import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../../i18n/language'
import type { PlayerInfo, Remark, RemarkEntry, Spot } from '../../shared/core/types'
import { isAccusation } from '../../shared/rules/meeting'
import { REMARK_ICONS } from './remarkIcons'
import { SpotSelect } from './SpotSelect'

interface Props {
  player: PlayerInfo
  said: RemarkEntry[]
  spots: Spot[]
  horror: boolean
  onRemark: (remark: Remark, spot?: Spot) => void
}

const TARGETED = ['suspect', 'doubt', 'nearBody', 'sawKill', 'sawVent'] as const
const TARGETED_IN_HORROR = [...TARGETED, 'looksSick'] as const

export const CardMenu = ({ player, said, spots, horror, onRemark }: Props) => {
  const { t } = useI18n()
  const [contradicting, setContradicting] = useState(false)
  const [seenAt, setSeenAt] = useState<Spot | null>(null)
  const menu = useRef<HTMLDivElement>(null)
  const hasAccused = said.some((entry) => isAccusation(entry.remark))
  const used = (remark: Remark) =>
    (isAccusation(remark) && hasAccused) || said.some((entry) => entry.remark === remark && entry.about === player.id)

  // The list scrolls so that the whole menu stays in view.
  useEffect(() => {
    menu.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [contradicting])

  if (contradicting) {
    return (
      <div ref={menu} className="card-menu" role="menu">
        <SpotSelect label={t.contradictPlace} spots={spots} value={seenAt} onChange={setSeenAt} none={t.forgotPlace} />
        <button type="button" role="menuitem" className="primary" onClick={() => onRemark('contradiction', seenAt ?? undefined)}>
          {t.send}
        </button>
      </div>
    )
  }

  return (
    <div ref={menu} className="card-menu" role="menu">
      {(horror ? TARGETED_IN_HORROR : TARGETED).map((remark) => (
        <button
          key={remark}
          type="button"
          role="menuitem"
          className={isAccusation(remark) ? 'accusation' : undefined}
          disabled={used(remark)}
          onClick={() => onRemark(remark)}
        >
          <span aria-hidden>{REMARK_ICONS[remark]} </span>
          {t[remark](player.name)}
        </button>
      ))}
      <button type="button" role="menuitem" disabled={used('contradiction') || !spots.length} onClick={() => setContradicting(true)}>
        <span aria-hidden>{REMARK_ICONS.contradiction} </span>
        {t.contradict(player.name)}
      </button>
    </div>
  )
}
