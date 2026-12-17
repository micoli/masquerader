import { FLOOR_TEXTURES, type FloorTexture } from '../../../src/shared/building/buildingSchema'

interface Props {
  floor: FloorTexture | undefined
  onChange: (floor: FloorTexture | undefined) => void
}

export const FloorField = ({ floor, onChange }: Props) => (
  <label>
    floor
    <select value={floor ?? ''} onChange={(e) => onChange((e.target.value || undefined) as FloorTexture | undefined)}>
      <option value="">default (wall skin)</option>
      {FLOOR_TEXTURES.map((texture) => (
        <option key={texture}>{texture}</option>
      ))}
    </select>
  </label>
)
