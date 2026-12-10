import { useI18n } from '../../i18n/language'

interface Props {
  title: string
  options: string[]
  names: Record<string, string>
  value: string | null
  // Offers to wear nothing in this slot.
  optional?: boolean
  onChange: (value: string | null) => void
}

export const AccessoryPicker = ({ title, options, names, value, optional, onChange }: Props) => {
  const { t } = useI18n()
  const choices = optional ? [null, ...options] : options

  return (
    <section className="accessory-picker">
      <h4>{title}</h4>
      <div className="choices">
        {choices.map((option) => (
          <button key={option ?? 'none'} className={option === value ? 'chosen' : undefined} aria-pressed={option === value} onClick={() => onChange(option)}>
            {option === null ? t.noAccessory : names[option]}
          </button>
        ))}
      </div>
    </section>
  )
}
