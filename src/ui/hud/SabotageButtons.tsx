import { useI18n } from '../../i18n/language'
import { BUILDINGS } from '../../shared/building/building'
import { offeredSabotages } from '../../shared/building/stations'
import type { Action, Snapshot } from '../../shared/core/types'
import { DoorsMenu } from './DoorsMenu'
import { SabotageButton } from './SabotageButton'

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
    <div className="sabotage-buttons" onClick={(event) => event.stopPropagation()}>
      {offeredSabotages(settings, building).map((target) => (
        <SabotageButton
          key={target}
          kind={target}
          label={labels[target]}
          cooldown={actions.sabotageCooldown}
          disabled={!actions.sabotage}
          onClick={() => onAct({ kind: 'sabotage', target })}
        />
      ))}
      {settings.doorsSabotage && (
        <DoorsMenu
          rooms={Object.keys(building.rooms)}
          disabled={!actions.doors}
          cooldown={actions.doorsCooldown}
          onClose={(room) => onAct({ kind: 'closeDoors', room })}
        />
      )}
    </div>
  )
}
