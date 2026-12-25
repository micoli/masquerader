import { useI18n } from '../../i18n/language'
import type { RealSnapshot } from '../../shared/realLife/types'
import { RealRoster } from './RealRoster'

interface Props {
  snapshot: RealSnapshot
  onRemove?: (id: string) => void
}

export const RoundPlayers = ({ snapshot, onRemove }: Props) => {
  const { t } = useI18n()
  const away = snapshot.roster.filter(({ connected }) => !connected).length

  return (
    <details className="real-section">
      <summary>
        {t.real.players}
        {away > 0 && ` (${t.real.awayCount(away)})`}
      </summary>
      <RealRoster snapshot={snapshot} onRemove={onRemove} />
    </details>
  )
}
