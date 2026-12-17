import type { BuildingJson } from '../../../src/shared/building/buildingSchema'
import { NumberField } from './NumberField'

interface Props {
  json: BuildingJson
  onChange: (json: BuildingJson) => void
}

export const BuildingFields = ({ json, onChange }: Props) => (
  <div className="inspector">
    <NumberField label="width" value={json.width} onChange={(width) => onChange({ ...json, width: Math.max(8, Math.round(width)) })} />
    <NumberField label="height" value={json.height} onChange={(height) => onChange({ ...json, height: Math.max(8, Math.round(height)) })} />
  </div>
)
