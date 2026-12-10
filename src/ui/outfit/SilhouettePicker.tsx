import { useI18n } from '../../i18n/language'
import { SILHOUETTES } from '../../shared/core/identity'

interface Props {
  silhouette: string
  onChange: (silhouette: string) => void
}

export const SilhouettePicker = ({ silhouette, onChange }: Props) => {
  const { t } = useI18n()
  const index = Math.max(0, SILHOUETTES.indexOf(silhouette))
  const step = (offset: number) => onChange(SILHOUETTES[(index + offset + SILHOUETTES.length) % SILHOUETTES.length])

  return (
    <section className="silhouette-picker">
      <h4>{t.silhouette}</h4>
      <div className="stepper">
        <button aria-label={t.previousSilhouette} onClick={() => step(-1)}>
          ‹
        </button>
        <strong>
          {index + 1} / {SILHOUETTES.length}
        </strong>
        <button aria-label={t.nextSilhouette} onClick={() => step(1)}>
          ›
        </button>
      </div>
    </section>
  )
}
