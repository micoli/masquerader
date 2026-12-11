import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../../i18n/language'
import { CAPES, GLOVES, HATS, MASKS, type Dress, type Outfit } from '../../shared/core/outfit'
import { loadDress, saveDress } from '../common/storage'
import { AccessoryPicker } from './AccessoryPicker'
import { ColourPicker } from './ColourPicker'
import { OutfitPreview } from './OutfitPreview'
import { OutfitShelf } from './OutfitShelf'
import { SilhouettePicker } from './SilhouettePicker'
import { TintPicker } from './TintPicker'

const NO_COLOUR = '#9a8fb0'

const TABS = ['presets', 'accessories', 'tints', 'colour'] as const

type Tab = (typeof TABS)[number]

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
  const [tab, setTab] = useState<Tab>('presets')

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
      <div className="outfit-stage">
        <OutfitPreview outfit={dress.outfit} color={dress.color ?? current ?? NO_COLOUR} />
        <SilhouettePicker silhouette={dress.outfit.silhouette} onChange={(silhouette) => restyle({ silhouette })} />
      </div>
      <nav className="outfit-tabs" role="tablist">
        {TABS.map((id) => (
          <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'chosen' : undefined} onClick={() => setTab(id)}>
            {t.outfitTabs[id]}
          </button>
        ))}
      </nav>
      <div className="outfit-panel" role="tabpanel">
        {tab === 'presets' && <OutfitShelf dress={dress} onPick={setDress} />}
        {tab === 'accessories' && (
          <>
            <AccessoryPicker title={t.mask} options={MASKS} names={t.masks} value={dress.outfit.mask} onChange={(mask) => mask && restyle({ mask })} />
            <AccessoryPicker title={t.hat} options={HATS} names={t.hats} value={dress.outfit.hat} optional onChange={(hat) => restyle({ hat })} />
            <AccessoryPicker title={t.gloves} options={GLOVES} names={t.glovesKinds} value={dress.outfit.gloves} optional onChange={(gloves) => restyle({ gloves })} />
            <AccessoryPicker title={t.cape} options={CAPES} names={t.capes} value={dress.outfit.cape} optional onChange={(cape) => restyle({ cape })} />
          </>
        )}
        {tab === 'tints' && <TintPicker tints={dress.outfit.tints} onChange={(tints) => restyle({ tints })} />}
        {tab === 'colour' && <ColourPicker color={dress.color} taken={taken} onChange={(color) => setDress({ ...dress, color })} />}
      </div>
      <footer>
        <button onClick={onClose}>{t.cancel}</button>
        <button className="primary" onClick={wear}>
          {t.wear}
        </button>
      </footer>
    </dialog>
  )
}
