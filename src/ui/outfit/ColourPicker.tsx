import { useI18n } from '../../i18n/language'
import { COLORS } from '../../shared/core/identity'

interface Props {
  color: string | null
  taken: string[]
  onChange: (color: string | null) => void
}

export const ColourPicker = ({ color, taken, onChange }: Props) => {
  const { t } = useI18n()

  return (
    <section className="colour-picker">
      <h4>{t.colour}</h4>
      <p className="setting-note">{t.colourHint}</p>
      <div className="swatches">
        <button
          className={color === null ? 'any chosen' : 'any'}
          aria-pressed={color === null}
          title={t.anyColour}
          onClick={() => onChange(null)}
        >
          ?
        </button>
        {COLORS.map((option) => (
          <button
            key={option}
            className={option === color ? 'chosen' : undefined}
            style={{ background: option }}
            aria-pressed={option === color}
            aria-label={option}
            title={taken.includes(option) ? t.colourTaken : undefined}
            disabled={taken.includes(option)}
            onClick={() => onChange(option)}
          />
        ))}
      </div>
    </section>
  )
}
