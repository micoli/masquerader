import { useState } from 'react'
import { useI18n } from '../../i18n/language'
import { CAPES, type Dress, GLOVES, HATS, MASKS, type Outfit, TINTS } from '../../shared/core/outfit'
import { loadDress } from '../common/storage'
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
  // Either the outfit is put on with each change, or once with the Wear button.
  confirm: { onWear: (dress: Dress) => void; onCancel: () => void } | { onChange: (dress: Dress) => void }
}

// Renders its parts side by side so that the caller lays them out (a grid in the dialog, a column in the lobby).
export const OutfitEditor = ({ taken, current, confirm }: Props) => {
  const { t } = useI18n()
  const [dress, setDraft] = useState(loadDress)
  const [tab, setTab] = useState<Tab>('presets')

  const colour = dress.color ?? current ?? NO_COLOUR
  const tint = TINTS[dress.outfit.tints.second]
  const accessory = { colour, tint }
  const setDress = (next: Dress) => {
    setDraft(next)
    if ('onChange' in confirm) confirm.onChange(next)
  }
  const restyle = (changes: Partial<Outfit>) => setDress({ ...dress, outfit: { ...dress.outfit, ...changes } })

  return (
    <>
      <div className="outfit-stage">
        <OutfitPreview outfit={dress.outfit} color={colour} />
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
            <AccessoryPicker
              title={t.mask}
              kind="mask"
              {...accessory}
              options={MASKS}
              names={t.masks}
              value={dress.outfit.mask}
              onChange={(mask) => mask && restyle({ mask })}
            />
            <AccessoryPicker
              title={t.hat}
              kind="hat"
              {...accessory}
              options={HATS}
              names={t.hats}
              value={dress.outfit.hat}
              optional
              onChange={(hat) => restyle({ hat })}
            />
            <AccessoryPicker
              title={t.gloves}
              kind="gloves"
              {...accessory}
              options={GLOVES}
              names={t.glovesKinds}
              value={dress.outfit.gloves}
              optional
              onChange={(gloves) => restyle({ gloves })}
            />
            <AccessoryPicker
              title={t.cape}
              kind="cape"
              {...accessory}
              options={CAPES}
              names={t.capes}
              value={dress.outfit.cape}
              optional
              onChange={(cape) => restyle({ cape })}
            />
          </>
        )}
        {tab === 'tints' && <TintPicker tints={dress.outfit.tints} onChange={(tints) => restyle({ tints })} />}
        {tab === 'colour' && <ColourPicker color={dress.color} taken={taken} onChange={(color) => setDress({ ...dress, color })} />}
      </div>
      {'onWear' in confirm && (
        <footer>
          <button onClick={confirm.onCancel}>{t.cancel}</button>
          <button className="primary" onClick={() => confirm.onWear(dress)}>
            {t.wear}
          </button>
        </footer>
      )}
    </>
  )
}
