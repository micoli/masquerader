import { type FloorTexture, SKINS_OF_UNIVERSE, UNIVERSES } from '../../../src/shared/building/buildingSchema'

interface Props {
  floor: FloorTexture | undefined
  onChange: (floor: FloorTexture | undefined) => void
}

export const FloorField = ({ floor, onChange }: Props) => (
  <label>
    floor
    <select value={floor ?? ''} onChange={(e) => onChange((e.target.value || undefined) as FloorTexture | undefined)}>
      <option value="">default (wall skin)</option>
      {UNIVERSES.map((universe) => (
        <optgroup key={universe} label={universe}>
          {SKINS_OF_UNIVERSE[universe].floors.map((texture) => (
            <option key={texture}>{texture}</option>
          ))}
        </optgroup>
      ))}
    </select>
  </label>
)
