import { useI18n } from '../../i18n/language'
import type { Action, Snapshot } from '../../shared/core/types'

interface Props {
  snapshot: Snapshot
  onAct: (action: Action) => void
}

export const PracticeRoleToggle = ({ snapshot, onAct }: Props) => {
  const { t } = useI18n()
  const impostor = snapshot.role === 'impostor'

  return (
    <div className="practice-role">
      <button onClick={() => onAct({ kind: 'practiceRole', role: impostor ? null : 'impostor' })}>
        {impostor ? t.practiceCrewmate : t.practiceImpostor}
      </button>
    </div>
  )
}
