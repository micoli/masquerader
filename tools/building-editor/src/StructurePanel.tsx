import type { BuildingJson } from '../../../src/shared/building/buildingSchema'
import { remove, type Selection, sameSelection } from './edits'

interface Props {
  json: BuildingJson
  selection: Selection | null
  onChange: (json: BuildingJson) => void
  onSelect: (selection: Selection | null) => void
}

interface Entry {
  key: string
  label: string
  detail: string
  selection: Selection
}

const entriesOf = (json: BuildingJson): Entry[] => [
  ...Object.entries(json.rooms).map(([name, r]) => ({
    key: `room-${name}`,
    label: name + (json.spawnRoom === name ? ' ★' : ''),
    detail: `${r.width}×${r.height}`,
    selection: { type: 'room', name } as Selection,
  })),
  ...json.corridors.map((c, index) => ({
    key: `corridor-${index}`,
    label: `corridor ${index + 1}`,
    detail: `${c.width}×${c.height}`,
    selection: { type: 'corridor', index } as Selection,
  })),
]

export const StructurePanel = ({ json, selection, onChange, onSelect }: Props) => (
  <section className="structure">
    <h3>Rooms and corridors</h3>
    <ul>
      {entriesOf(json).map(({ key, label, detail, selection: target }) => (
        <li key={key} className={sameSelection(selection, target) ? 'on' : undefined}>
          <button className="pick" onClick={() => onSelect(target)}>
            {label}
            <small>{detail}</small>
          </button>
          <button
            className="drop"
            title="Delete"
            onClick={() => {
              onChange(remove(json, target))
              onSelect(null)
            }}
          >
            ✕
          </button>
        </li>
      ))}
    </ul>
  </section>
)
