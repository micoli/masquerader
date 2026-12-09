import { useI18n } from '../../i18n/language'
import type { Action, Snapshot } from '../../shared/core/types'

interface Props {
  snapshot: Snapshot
  onAct: (action: Action) => void
}

export const SabotageButtons = ({ snapshot, onAct }: Props) => {
  const { t } = useI18n()
  const { role, phase, actions } = snapshot

  if (role !== 'impostor' || (phase !== 'playing' && phase !== 'lobby')) return null

  return (
    <div className="sabotage-buttons">
      {(['lights', 'boiler'] as const).map((target) => (
        <button key={target} disabled={!actions.sabotage} onClick={() => onAct({ kind: 'sabotage', target })}>
          {target === 'lights' ? t.sabotageLights : t.sabotageBoiler}
        </button>
      ))}
      {actions.sabotageCooldown > 0 && <small>{actions.sabotageCooldown}s</small>}
    </div>
  )
}
