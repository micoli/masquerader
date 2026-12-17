import { SKINS_OF_UNIVERSE, UNIVERSES, type WallSkin } from '../../../src/shared/building/buildingSchema'

interface Props {
  walls: WallSkin | undefined
  onChange: (walls: WallSkin | undefined) => void
}

export const WallsField = ({ walls, onChange }: Props) => (
  <label>
    walls
    <select value={walls ?? ''} onChange={(e) => onChange((e.target.value || undefined) as WallSkin | undefined)}>
      <option value="">default (building)</option>
      {UNIVERSES.map((universe) => (
        <optgroup key={universe} label={universe}>
          {SKINS_OF_UNIVERSE[universe].walls.map((skin) => (
            <option key={skin}>{skin}</option>
          ))}
        </optgroup>
      ))}
    </select>
  </label>
)
