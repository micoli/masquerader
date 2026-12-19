import { useState } from 'react'
import { useI18n } from '../../i18n/language'
import { BUILDING_IDS } from '../../shared/building/building'
import type { Action, Snapshot } from '../../shared/core/types'
import { BuildingSelect } from './BuildingSelect'

interface Props {
  snapshot: Snapshot
  onAct: (action: Action) => void
}

export const BuildingPicker = ({ snapshot, onAct }: Props) => {
  const { t } = useI18n()
  const candidates = BUILDING_IDS.filter((id) => id !== snapshot.building)
  const [choice, setChoice] = useState(candidates[0])
  const selected = candidates.includes(choice) ? choice : candidates[0]

  return (
    <div className="building">
      <span>
        {t.building} : <strong>{t.buildings[snapshot.building] ?? snapshot.building}</strong>
      </span>
      {selected && (
        <>
          <BuildingSelect ids={candidates} value={selected} onChange={setChoice} />
          <button onClick={() => onAct({ kind: 'proposeBuilding', id: selected })}>{t.proposeBuilding}</button>
        </>
      )}
    </div>
  )
}
