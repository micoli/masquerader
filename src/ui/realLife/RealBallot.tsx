import { useState } from 'react'
import { useI18n } from '../../i18n/language'
import type { RealPlayerInfo } from '../../shared/realLife/types'
import { ConfirmDialog } from '../common/ConfirmDialog'
import { PlayerTag } from '../hud/PlayerTag'

interface Props {
  candidates: RealPlayerInfo[]
  // For a player, or null to skip.
  onVote: (target: string | null) => void
}

export const RealBallot = ({ candidates, onVote }: Props) => {
  const { t } = useI18n()
  const [chosen, setChosen] = useState<RealPlayerInfo | null>(null)

  return (
    <div className="real-ballot">
      {candidates.map((player) => (
        <button key={player.id} type="button" className="real-main" onClick={() => setChosen(player)}>
          <PlayerTag player={player} />
        </button>
      ))}
      <button type="button" className="real-main" onClick={() => onVote(null)}>
        {t.skip}
      </button>
      {chosen && (
        <ConfirmDialog
          message={t.real.confirmVote(chosen.name)}
          action={t.vote}
          onConfirm={() => onVote(chosen.id)}
          onCancel={() => setChosen(null)}
        />
      )}
    </div>
  )
}
