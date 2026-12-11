import { useI18n } from '../../i18n/language'
import type { Snapshot } from '../../shared/core/types'

export const CarryingBadge = ({ snapshot }: { snapshot: Snapshot }) => {
  const { t } = useI18n()
  const carrying = snapshot.tasks.some((task) => task.kind === 'delivery' && task.step > 0 && task.station)

  if (snapshot.phase !== 'playing' || !snapshot.alive || !carrying) return null
  if (snapshot.sabotage?.kind === 'communications') return null

  return <aside className="carrying">🍽️ {t.carryingTray}</aside>
}
