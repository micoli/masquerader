import { useState } from 'react'
import { useI18n } from '../../i18n/language'
import type { Universe } from '../../shared/building/buildingSchema'
import { BOT_NAMES } from '../../shared/core/identity'
import { READY_MADE } from '../../shared/core/outfit'
import { loadShelf, saveShelf } from '../common/storage'
import { SavedSlot } from './SavedSlot'
import { keep, type Look, type SavedOutfit } from './savedOutfits'

interface Props {
  universe: Universe
  look: Look
  onPick: (look: Look) => void
}

export const OutfitShelf = ({ universe, look, onPick }: Props) => {
  const { t } = useI18n()
  const readyMade = BOT_NAMES.map((bot, rank) => ({
    name: universe === 'historical' ? bot : (t.readyMadeNames[universe]?.[rank] ?? bot),
    outfit: READY_MADE[universe][rank],
  })).sort((a, b) => a.name.localeCompare(b.name))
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
        {readyMade.map(({ name, outfit }) => (
          <button key={name} onClick={() => onPick({ ...look, outfit })}>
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
