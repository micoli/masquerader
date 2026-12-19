import { useState } from 'react'
import { useI18n } from '../../i18n/language'
import type { Action, Snapshot } from '../../shared/core/types'
import { OutfitAccessDialog } from './OutfitAccessDialog'

export interface OutfitAccess {
  snapshot: Snapshot
  onAct: (action: Action) => void
}

export const outfitIn = (snapshot: Snapshot | null | undefined, onAct: (action: Action) => void): OutfitAccess | undefined => {
  if (!snapshot || snapshot.phase === 'lobby' || snapshot.phase === 'ended') return undefined
  return { snapshot, onAct }
}

export const OutfitButton = (access: OutfitAccess) => {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)

  return (
    <>
      <button className="outfit-button" onClick={() => setOpen(true)}>
        🎭 {t.myOutfit}
      </button>
      {open && <OutfitAccessDialog {...access} onClose={() => setOpen(false)} />}
    </>
  )
}
