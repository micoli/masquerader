import { useI18n } from '../../i18n/language'
import { sameSpot } from '../../shared/building/locate'
import type { Spot } from '../../shared/core/types'
import { spotName } from '../hud/spotName'

interface Props {
  label: string
  spots: Spot[]
  value: Spot
  onChange: (spot: Spot) => void
}

export const SpotSelect = ({ label, spots, value, onChange }: Props) => {
  const { t } = useI18n()

  return (
    <label>
      {label}
      <select
        value={spots.findIndex((spot) => sameSpot(spot, value))}
        onChange={(e) => onChange(spots[Number(e.target.value)]!)}
      >
        {spots.map((spot, index) => (
          <option key={index} value={index}>
            {spotName(t, spot)}
          </option>
        ))}
      </select>
    </label>
  )
}
