import { type BuildingJson, CAMERA_SWEEPS } from '../../../src/shared/building/buildingSchema'
import { updateCamera } from './edits'
import { NumberField } from './NumberField'
import { TurnDial } from './TurnDial'

interface Props {
  json: BuildingJson
  index: number
  onChange: (json: BuildingJson) => void
}

export const CameraFields = ({ json, index, onChange }: Props) => {
  const camera = json.cameras?.[index]
  if (!camera) return null
  return (
    <>
      <p className="hint">Hangs in {camera.room}. Drag it, or use the arrows, to move it along the walls.</p>
      <NumberField
        label="index"
        value={camera.index}
        onChange={(value) => onChange(updateCamera(json, index, { index: Math.round(value) }))}
      />
      <label>
        sweep
        <select value={camera.sweep} onChange={(e) => onChange(updateCamera(json, index, { sweep: Number(e.target.value) }))}>
          {CAMERA_SWEEPS.map((sweep) => (
            <option key={sweep} value={sweep}>
              ±{sweep}°
            </option>
          ))}
        </select>
      </label>
      <TurnDial turn={camera.turn} withLabel onChange={(turn) => onChange(updateCamera(json, index, { turn }))} />
    </>
  )
}
