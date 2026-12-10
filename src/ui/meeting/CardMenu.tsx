import { useState } from 'react'
import { useI18n } from '../../i18n/language'
import { isAccusation } from '../../shared/rules/meeting'
import type { PlayerInfo, Remark, RemarkEntry, Spot } from '../../shared/core/types'
import { SpotSelect } from './SpotSelect'

interface Props {
  player: PlayerInfo
  canVote: boolean
  said: RemarkEntry[]
  spots: Spot[]
  onVote: () => void
  onRemark: (remark: Remark, spot?: Spot) => void
}

const TARGETED = ['suspect', 'nearBody', 'sawKill', 'sawVent'] as const

export const CardMenu = ({ player, canVote, said, spots, onVote, onRemark }: Props) => {
  const { t } = useI18n()
  const [seenAt, setSeenAt] = useState<Spot | null>(null)
  const hasAccused = said.some((entry) => isAccusation(entry.remark))
  const used = (remark: Remark) =>
    (isAccusation(remark) && hasAccused) || said.some((entry) => entry.remark === remark && entry.about === player.id)

  if (seenAt) {
    return (
      <div className="card-menu" role="menu">
        <SpotSelect label={t.contradictPlace} spots={spots} value={seenAt} onChange={setSeenAt} />
        <button type="button" role="menuitem" className="primary" onClick={() => onRemark('contradiction', seenAt)}>
          {t.send}
        </button>
      </div>
    )
  }

  return (
    <div className="card-menu" role="menu">
      {canVote && (
        <button type="button" role="menuitem" className="primary" onClick={onVote}>
          {t.vote}
        </button>
      )}
      {TARGETED.map((remark) => (
        <button
          key={remark}
          type="button"
          role="menuitem"
          className={isAccusation(remark) ? 'accusation' : undefined}
          disabled={used(remark)}
          onClick={() => onRemark(remark)}
        >
          {t[remark](player.name)}
        </button>
      ))}
      <button
        type="button"
        role="menuitem"
        disabled={used('contradiction') || !spots.length}
        onClick={() => setSeenAt(spots[0]!)}
      >
        {t.contradict(player.name)}
      </button>
    </div>
  )
}
