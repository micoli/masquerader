import { useI18n } from '../../i18n/language'
import { sameSpot } from '../../shared/building/locate'
import type { Spot } from '../../shared/core/types'
import { spotName } from '../hud/spotName'

interface Props {
  label: string
  spots: Spot[]
  value: Spot | null
  onChange: (spot: Spot | null) => void
  // A first entry standing for no place at all.
  none?: string
}

export const SpotSelect = ({ label, spots, value, onChange, none }: Props) => {
  const { t } = useI18n()

  return (
    <label>
      {label}
      <select
        value={value ? spots.findIndex((spot) => sameSpot(spot, value)) : -1}
        onChange={(e) => onChange(spots[Number(e.target.value)] ?? null)}
      >
        {none && <option value={-1}>{none}</option>}
        {spots.map((spot, index) => (
          <option key={index} value={index}>
            {spotName(t, spot)}
          </option>
        ))}
      </select>
    </label>
  )
}
