import { useI18n } from '../../i18n/language'

interface Props {
  ids: string[]
  value: string
  onChange: (id: string) => void
}

export const BuildingSelect = ({ ids, value, onChange }: Props) => {
  const { t } = useI18n()

  return (
    <select aria-label={t.building} value={value} onChange={(event) => onChange(event.target.value)}>
      {ids.map((id) => (
        <option key={id} value={id}>
          {t.buildings[id] ?? id}
        </option>
      ))}
    </select>
  )
}
