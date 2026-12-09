import { useI18n } from '../../i18n/language'
import type { Role, Snapshot } from '../../shared/core/types'
import { PlayerTag } from '../hud/PlayerTag'

interface Props {
  snapshot: Snapshot
  winner: Role
}

export const EndScreen = ({ snapshot, winner }: Props) => {
  const { t } = useI18n()

  return (
    <div className="end">
      <h2>{winner === 'crewmate' ? t.crewWins : t.impostorsWin}</h2>
      <ul>
        {snapshot.roster.map((player) => {
          const role = snapshot.roles?.[player.id]
          if (!role) return null
          return (
            <li key={player.id}>
              <PlayerTag player={player} /> : {t[role]}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
