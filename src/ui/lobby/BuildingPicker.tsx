import { useI18n } from '../../i18n/language'
import { BUILDING_IDS } from '../../shared/building/building'
import type { Action, Snapshot } from '../../shared/core/types'

interface Props {
  snapshot: Snapshot
  onAct: (action: Action) => void
}

export const BuildingPicker = ({ snapshot, onAct }: Props) => {
  const { t } = useI18n()

  return (
    <div className="building">
      <span>
        {t.building} : <strong>{t.buildings[snapshot.building] ?? snapshot.building}</strong>
      </span>
      {BUILDING_IDS.filter((id) => id !== snapshot.building).map((id) => (
        <button key={id} onClick={() => onAct({ kind: 'proposeBuilding', id })}>
          {t.proposeBuilding} : {t.buildings[id] ?? id}
        </button>
      ))}
    </div>
  )
}
