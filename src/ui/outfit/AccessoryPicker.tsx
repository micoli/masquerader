import { useI18n } from '../../i18n/language'
import { AccessoryThumbnail } from './AccessoryThumbnail'

interface Props {
  title: string
  // The prefix of the accessory models: mask, hat, gloves or cape.
  kind: string
  options: string[]
  names: Record<string, string>
  value: string | null
  colour: string
  tint: string
  // Offers to wear nothing in this slot.
  optional?: boolean
  onChange: (value: string | null) => void
}

export const AccessoryPicker = ({ title, kind, options, names, value, colour, tint, optional, onChange }: Props) => {
  const { t } = useI18n()
  const choices = optional ? [null, ...options] : options

  return (
    <section className="accessory-picker">
      <h4>{title}</h4>
      <div className="choices">
        {choices.map((option) => {
          const name = option === null ? t.noAccessory : names[option]
          return (
            <button
              key={option ?? 'none'}
              className={option === value ? 'chosen' : undefined}
              aria-pressed={option === value}
              aria-label={name}
              title={name}
              onClick={() => onChange(option)}
            >
              {option === null ? (
                <span className="thumbnail-name">{name}</span>
              ) : (
                <AccessoryThumbnail accessory={`${kind}-${option}`} colour={colour} tint={tint} name={name} />
              )}
            </button>
          )
        })}
      </div>
    </section>
  )
}
