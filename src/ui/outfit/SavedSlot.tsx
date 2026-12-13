import { useI18n } from '../../i18n/language'
import { SaveIcon } from '../common/SaveIcon'
import { NAME_LENGTH, type SavedOutfit } from './savedOutfits'

interface Props {
  slot: SavedOutfit | null
  defaultName: string
  onWear: () => void
  onSave: (name: string) => void
  onRename: (name: string) => void
  onClear: () => void
}

export const SavedSlot = ({ slot, defaultName, onWear, onSave, onRename, onClear }: Props) => {
  const { t } = useI18n()

  if (!slot)
    return (
      <li className="empty">
        <button onClick={() => onSave(defaultName)}>＋ {t.saveHere}</button>
      </li>
    )

  return (
    <li>
      <input
        type="text"
        aria-label={t.outfitName}
        value={slot.name}
        maxLength={NAME_LENGTH}
        onChange={(event) => onRename(event.target.value)}
      />
      <button onClick={onWear}>{t.wearSaved}</button>
      <button className="icon-button" title={t.overwrite} aria-label={t.overwrite} onClick={() => onSave(slot.name)}>
        <SaveIcon />
      </button>
      <button title={t.clearSlot} aria-label={t.clearSlot} onClick={onClear}>
        ✕
      </button>
    </li>
  )
}
