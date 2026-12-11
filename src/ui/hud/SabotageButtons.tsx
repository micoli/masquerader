import { useI18n } from '../../i18n/language'
import { BUILDINGS } from '../../shared/building/building'
import type { Action, Snapshot } from '../../shared/core/types'
import { offeredSabotages } from '../../shared/rules/sabotage'
import { DoorsMenu } from './DoorsMenu'

interface Props {
  snapshot: Snapshot
  onAct: (action: Action) => void
}

export const SabotageButtons = ({ snapshot, onAct }: Props) => {
  const { t } = useI18n()
  const { role, phase, actions, settings } = snapshot
  const building = BUILDINGS[snapshot.building]

  if (!building || role !== 'impostor' || (phase !== 'playing' && phase !== 'lobby')) return null

  const labels = { lights: t.sabotageLights, boiler: t.sabotageBoiler, communications: t.sabotageCommunications }

  return (
    <div className="sabotage-buttons">
      {offeredSabotages(settings, building).map((target) => (
        <button key={target} disabled={!actions.sabotage} onClick={() => onAct({ kind: 'sabotage', target })}>
          {labels[target]}
        </button>
      ))}
      {actions.sabotageCooldown > 0 && <small>{actions.sabotageCooldown}s</small>}
      {settings.doorsSabotage && (
        <DoorsMenu rooms={Object.keys(building.rooms)} disabled={!actions.doors} onClose={(room) => onAct({ kind: 'closeDoors', room })} />
      )}
      {settings.doorsSabotage && actions.doorsCooldown > 0 && <small>{actions.doorsCooldown}s</small>}
    </div>
  )
}
