import { useState } from 'react'
import { useI18n } from '../../i18n/language'
import { NAME_LENGTH } from '../../shared/core/config'
import { OutfitDialog } from '../outfit/OutfitDialog'

interface Props {
  name: string
  onRename: (name: string) => void
}

export const HomePlayerSection = ({ name, onRename }: Props) => {
  const { t } = useI18n()
  const [dressing, setDressing] = useState(false)

  return (
    <section className="home-section home-player" aria-label={t.playerSection}>
      <h2>{t.playerSection}</h2>
      <div className="inline-field">
        <input
          type="text"
          aria-label={t.nickname}
          placeholder={t.nickname}
          value={name}
          maxLength={NAME_LENGTH}
          onChange={(e) => onRename(e.target.value)}
        />
        <button aria-label={t.myOutfit} title={t.myOutfit} onClick={() => setDressing(true)}>
          🎭
        </button>
      </div>
      {dressing && <OutfitDialog taken={[]} onClose={() => setDressing(false)} />}
    </section>
  )
}
