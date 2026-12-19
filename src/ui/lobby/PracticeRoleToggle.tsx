import { useI18n } from '../../i18n/language'
import type { Action, Snapshot } from '../../shared/core/types'

interface Props {
  snapshot: Snapshot
  onAct: (action: Action) => void
  onChosen?: () => void
}

export const PracticeRoleToggle = ({ snapshot, onAct, onChosen }: Props) => {
  const { t } = useI18n()
  const impostor = snapshot.role === 'impostor'

  const choose = (role: 'impostor' | null) => {
    onAct({ kind: 'practiceRole', role })
    onChosen?.()
  }

  return (
    <div className="practice-role">
      <button aria-pressed={!impostor} onClick={() => choose(null)}>
        {t.practiceCrewmate}
      </button>
      <button aria-pressed={impostor} onClick={() => choose('impostor')}>
        {t.practiceImpostor}
      </button>
    </div>
  )
}
