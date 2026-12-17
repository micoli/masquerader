import type { BuildingJson } from '../../../src/shared/building/buildingSchema'
import { corridorsOf, remove, roomsOf, type Selection, sameSelection } from './edits'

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
  ...Object.entries(roomsOf(json)).map(([name, r]) => ({
    key: `room-${name}`,
    label: name + (json.spawnRoom === name ? ' ★' : ''),
    detail: `${r.width}×${r.height}`,
    selection: { type: 'room', name } as Selection,
  })),
  ...corridorsOf(json).map((c, index) => ({
    key: `corridor-${index}`,
    label: `corridor ${index + 1}`,
    detail: `${c.width}×${c.height}`,
    selection: { type: 'corridor', index } as Selection,
  })),
]

export const StructurePanel = ({ json, selection, onChange, onSelect }: Props) => (
  <div className="structure">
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
  </div>
)
