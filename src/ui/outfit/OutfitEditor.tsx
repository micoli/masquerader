import { useState } from 'react'
import { useI18n } from '../../i18n/language'
import type { Universe } from '../../shared/building/buildingSchema'
import { UNIVERSES } from '../../shared/building/buildingSchema'
import { CATALOGS, type Dress, type Outfit, randomOutfit, TINTS } from '../../shared/core/outfit'
import { loadDress } from '../common/storage'
import { AccessoryPicker } from './AccessoryPicker'
import { ColourPicker } from './ColourPicker'
import { OutfitPreview } from './OutfitPreview'
import { OutfitShelf } from './OutfitShelf'
import { SilhouettePicker } from './SilhouettePicker'
import type { Look } from './savedOutfits'
import { TintPicker } from './TintPicker'

const NO_COLOUR = '#9a8fb0'

const TABS = ['presets', 'accessories', 'tints', 'colour'] as const

type Tab = (typeof TABS)[number]

interface Props {
  // The universe whose outfit is edited first; the others are one tap away.
  universe?: Universe
  // Colours worn by the other players, which cannot be chosen.
  taken: string[]
  // The colour the game gave this player, shown while they have no preference.
  current?: string
  // The colour cannot be chosen: it stays the one the game gave.
  colourLocked?: boolean
  // Either the outfit is put on with each change, or once with the Wear button.
  confirm: { onWear: (dress: Dress) => void; onCancel: () => void } | { onChange: (dress: Dress) => void }
}

// Renders its parts side by side so that the caller lays them out (a grid in the dialog, a column in the lobby).
export const OutfitEditor = ({ universe: first = 'historical', taken, current, colourLocked, confirm }: Props) => {
  const { t } = useI18n()
  const [dress, setDraft] = useState(loadDress)
  const [tab, setTab] = useState<Tab>('presets')
  const [universe, setUniverse] = useState(first)

  const outfit = dress.wardrobe[universe]
  const catalog = CATALOGS[universe]
  const colour = dress.color ?? current ?? NO_COLOUR
  const tint = TINTS[outfit.tints.second]
  const accessory = { colour, tint }
  const setDress = (next: Dress) => {
    setDraft(next)
    if ('onChange' in confirm) confirm.onChange(next)
  }
  const wear = ({ outfit: worn, color }: Look) => setDress({ wardrobe: { ...dress.wardrobe, [universe]: worn }, color })
  const restyle = (changes: Partial<Outfit>) => wear({ outfit: { ...outfit, ...changes }, color: dress.color })

  return (
    <>
      <div className="outfit-stage">
        <OutfitPreview outfit={outfit} color={colour} />
        <SilhouettePicker silhouette={outfit.silhouette} onChange={(silhouette) => restyle({ silhouette })} />
        <button className="dice" title={t.randomOutfit} aria-label={t.randomOutfit} onClick={() => restyle(randomOutfit(universe))}>
          🎲
        </button>
      </div>
      <nav className="outfit-tabs outfit-universes" role="tablist" aria-label={t.universe}>
        {UNIVERSES.map((id) => (
          <button
            key={id}
            role="tab"
            aria-selected={universe === id}
            className={universe === id ? 'chosen' : undefined}
            onClick={() => setUniverse(id)}
          >
            {t.universes[id]}
          </button>
        ))}
      </nav>
      <nav className="outfit-tabs" role="tablist">
        {TABS.filter((id) => !(colourLocked && id === 'colour')).map((id) => (
          <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'chosen' : undefined} onClick={() => setTab(id)}>
            {t.outfitTabs[id]}
          </button>
        ))}
      </nav>
      <div className="outfit-panel" role="tabpanel">
        {tab === 'presets' && <OutfitShelf key={universe} universe={universe} look={{ outfit, color: dress.color }} onPick={wear} />}
        {tab === 'accessories' && (
          <>
            {catalog.masks.length > 0 && (
              <AccessoryPicker
                title={t.mask}
                kind="mask"
                {...accessory}
                options={catalog.masks}
                names={t.masks}
                value={outfit.mask}
                onChange={(mask) => mask && restyle({ mask })}
              />
            )}
            <AccessoryPicker
              title={t.hat}
              kind="hat"
              {...accessory}
              options={catalog.hats}
              names={t.hats}
              value={outfit.hat}
              optional
              onChange={(hat) => restyle({ hat })}
            />
            <AccessoryPicker
              title={t.gloves}
              kind="gloves"
              {...accessory}
              options={catalog.gloves}
              names={t.glovesKinds}
              value={outfit.gloves}
              optional
              onChange={(gloves) => restyle({ gloves })}
            />
            <AccessoryPicker
              title={t.cape}
              kind="cape"
              {...accessory}
              options={catalog.capes}
              names={t.capes}
              value={outfit.cape}
              optional={!catalog.capeRequired}
              onChange={(cape) => (cape || !catalog.capeRequired) && restyle({ cape })}
            />
          </>
        )}
        {tab === 'tints' && <TintPicker tints={outfit.tints} onChange={(tints) => restyle({ tints })} />}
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
