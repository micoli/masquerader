import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../../i18n/language'
import { MASKS, type Dress, type Outfit } from '../../shared/core/outfit'
import { loadDress, saveDress } from '../common/storage'
import { AccessoryPicker } from './AccessoryPicker'
import { ColourPicker } from './ColourPicker'
import { OutfitPreview } from './OutfitPreview'
import { SilhouettePicker } from './SilhouettePicker'
import { TintPicker } from './TintPicker'

const NO_COLOUR = '#9a8fb0'

interface Props {
  // Colours worn by the other players, which cannot be chosen.
  taken: string[]
  // The colour the game gave this player, shown while they have no preference.
  current?: string
  onDress?: (dress: Dress) => void
  onClose: () => void
}

export const OutfitDialog = ({ taken, current, onDress, onClose }: Props) => {
  const { t } = useI18n()
  const ref = useRef<HTMLDialogElement>(null)
  const [dress, setDress] = useState(loadDress)

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal()
  }, [])

  const restyle = (changes: Partial<Outfit>) => setDress({ ...dress, outfit: { ...dress.outfit, ...changes } })

  const wear = () => {
    saveDress(dress)
    onDress?.(dress)
    onClose()
  }

  return (
    <dialog ref={ref} className="outfit-dialog" aria-label={t.outfit} onClose={onClose}>
      <h2>{t.outfit}</h2>
      <OutfitPreview outfit={dress.outfit} color={dress.color ?? current ?? NO_COLOUR} />
      <SilhouettePicker silhouette={dress.outfit.silhouette} onChange={(silhouette) => restyle({ silhouette })} />
      <AccessoryPicker title={t.mask} options={MASKS} names={t.masks} value={dress.outfit.mask} onChange={(mask) => mask && restyle({ mask })} />
      <TintPicker tints={dress.outfit.tints} onChange={(tints) => restyle({ tints })} />
      <ColourPicker color={dress.color} taken={taken} onChange={(color) => setDress({ ...dress, color })} />
      <footer>
        <button onClick={onClose}>{t.cancel}</button>
        <button className="primary" onClick={wear}>
          {t.wear}
        </button>
      </footer>
    </dialog>
  )
}
