import { useState } from 'react'
import { useI18n } from '../../i18n/language'
import type { Universe } from '../../shared/building/buildingSchema'
import { BOT_NAMES } from '../../shared/core/identity'
import { READY_MADE_OUTFITS } from '../../shared/core/outfit'
import { loadShelf, saveShelf } from '../common/storage'
import { SavedSlot } from './SavedSlot'
import { keep, type Look, type SavedOutfit } from './savedOutfits'

const READY_MADE_NAMES = [...BOT_NAMES].sort((a, b) => a.localeCompare(b))

interface Props {
  universe: Universe
  look: Look
  onPick: (look: Look) => void
}

export const OutfitShelf = ({ universe, look, onPick }: Props) => {
  const { t } = useI18n()
  const [shelf, setShelf] = useState(() => loadShelf(universe))
  // Only the first empty slot is offered, to keep the list short.
  const firstEmpty = shelf.indexOf(null)

  const store = (index: number, slot: SavedOutfit | null) => {
    const next = keep(shelf, index, slot)
    setShelf(next)
    saveShelf(universe, next)
  }

  return (
    <section className="outfit-shelf">
      <h4>{t.readyMade}</h4>
      <div className="choices">
        {READY_MADE_NAMES.map((name) => (
          <button key={name} onClick={() => onPick({ ...look, outfit: READY_MADE_OUTFITS[name] })}>
            {name}
          </button>
        ))}
      </div>
      <h4>{t.savedOutfits}</h4>
      <ol className="saved">
        {shelf.map((slot, index) =>
          slot || index === firstEmpty ? (
            <SavedSlot
              key={index}
              slot={slot}
              defaultName={t.outfitNumber(index + 1)}
              onWear={() => slot && onPick(slot.dress)}
              onSave={(name) => store(index, { name, dress: look })}
              onRename={(name) => slot && store(index, { ...slot, name })}
              onClear={() => store(index, null)}
            />
          ) : null,
        )}
      </ol>
    </section>
  )
}
