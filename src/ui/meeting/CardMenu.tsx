import { useI18n } from '../../i18n/language'
import { QUICK_REMARKS, isAccusation } from '../../shared/rules/meeting'
import type { PlayerInfo, Remark, RemarkEntry } from '../../shared/core/types'

interface Props {
  player: PlayerInfo
  canVote: boolean
  said: RemarkEntry[]
  onVote: () => void
  onRemark: (remark: Remark) => void
}

const TARGETED = QUICK_REMARKS.filter((remark) => remark !== 'noIdea')

export const CardMenu = ({ player, canVote, said, onVote, onRemark }: Props) => {
  const { t } = useI18n()
  const hasAccused = said.some((entry) => isAccusation(entry.remark))
  const used = (remark: Remark) =>
    (isAccusation(remark) && hasAccused) || said.some((entry) => entry.remark === remark && entry.about === player.id)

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
    </div>
  )
}
