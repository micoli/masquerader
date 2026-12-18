import { useState } from 'react'
import { useI18n } from '../../i18n/language'
import { BUILDINGS } from '../../shared/building/building'
import type { Action, Snapshot } from '../../shared/core/types'
import { OutfitDialog } from './OutfitDialog'

export interface OutfitAccess {
  snapshot: Snapshot
  onAct: (action: Action) => void
}

export const outfitIn = (snapshot: Snapshot | null | undefined, onAct: (action: Action) => void): OutfitAccess | undefined => {
  if (!snapshot || snapshot.phase === 'lobby' || snapshot.phase === 'ended') return undefined
  return { snapshot, onAct }
}

export const OutfitButton = ({ snapshot, onAct }: OutfitAccess) => {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const self = snapshot.roster.find((player) => player.id === snapshot.selfId)
  const taken = snapshot.roster.filter((player) => player !== self).map((player) => player.color)

  return (
    <>
      <button className="outfit-button" onClick={() => setOpen(true)}>
        🎭 {t.myOutfit}
      </button>
      {open && (
        <OutfitDialog
          universe={BUILDINGS[snapshot.building]?.universe}
          taken={taken}
          current={self?.color}
          colourLocked={!self?.waiting}
          onDress={(dress) => onAct({ kind: 'dress', ...dress })}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  )
}
