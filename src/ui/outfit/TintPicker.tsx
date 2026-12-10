import { useI18n } from '../../i18n/language'
import { TINT_IDS, TINTS, type Tints } from '../../shared/core/outfit'

interface Props {
  tints: Tints
  onChange: (tints: Tints) => void
}

export const TintPicker = ({ tints, onChange }: Props) => {
  const { t } = useI18n()

  return (
    <section className="tint-picker">
      {(['main', 'second'] as const).map((slot) => (
        <div key={slot}>
          <h4>{t.tintSlots[slot]}</h4>
          <div className="swatches">
            {TINT_IDS.map((id) => (
              <button
                key={id}
                className={tints[slot] === id ? 'chosen' : undefined}
                style={{ background: TINTS[id] }}
                aria-pressed={tints[slot] === id}
                aria-label={t.tints[id]}
                title={t.tints[id]}
                onClick={() => onChange({ ...tints, [slot]: id })}
              />
            ))}
          </div>
        </div>
      ))}
    </section>
  )
}
