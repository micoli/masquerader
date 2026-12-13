import type { BuildingJson } from '../../../src/shared/building/buildingSchema'
import type { Rect } from '../../../src/shared/building/furnish'
import { remove, renameRoom, rotate, type Selection, updateFurnishing, updateRect } from './edits'

interface Props {
  json: BuildingJson
  selection: Selection | null
  models: string[]
  onChange: (json: BuildingJson) => void
  onSelect: (selection: Selection | null) => void
}

const Number_ = ({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) => (
  <label>
    {label}
    <input type="number" step="0.5" value={value} onChange={(e) => onChange(Number(e.target.value))} />
  </label>
)

const RectFields = ({ rect, onChange }: { rect: Rect; onChange: (rect: Rect) => void }) => (
  <>
    {(['x', 'y', 'width', 'height'] as const).map((key) => (
      <Number_
        key={key}
        label={key}
        value={rect[key]}
        onChange={(value) => onChange({ ...rect, [key]: Math.max(key === 'width' || key === 'height' ? 1 : 0, Math.round(value)) })}
      />
    ))}
  </>
)

export const Inspector = ({ json, selection, models, onChange, onSelect }: Props) => {
  const furnishing = selection?.type === 'furnishing' ? json.furnishings[selection.index] : undefined
  const rect =
    selection?.type === 'room' ? json.rooms[selection.name] : selection?.type === 'corridor' ? json.corridors[selection.index] : undefined

  return (
    <section className="inspector">
      <h3>Building</h3>
      <Number_ label="width" value={json.width} onChange={(width) => onChange({ ...json, width: Math.max(8, Math.round(width)) })} />
      <Number_ label="height" value={json.height} onChange={(height) => onChange({ ...json, height: Math.max(8, Math.round(height)) })} />
      <h3>Selection</h3>
      {!selection && <p className="hint">Nothing selected</p>}
      {selection?.type === 'room' && (
        <label>
          name
          <input
            defaultValue={selection.name}
            key={selection.name}
            onBlur={(e) => {
              const name = e.target.value.trim()
              onChange(renameRoom(json, selection.name, name))
              if (name && !json.rooms[name]) onSelect({ type: 'room', name })
            }}
          />
        </label>
      )}
      {rect && selection && <RectFields rect={rect} onChange={(next) => onChange(updateRect(json, selection, next))} />}
      {furnishing && selection?.type === 'furnishing' && (
        <>
          <label>
            model
            <select value={furnishing.model} onChange={(e) => onChange(updateFurnishing(json, selection.index, { model: e.target.value }))}>
              {models.map((model) => (
                <option key={model}>{model}</option>
              ))}
            </select>
          </label>
          <Number_ label="x" value={furnishing.x} onChange={(x) => onChange(updateFurnishing(json, selection.index, { x }))} />
          <Number_ label="y" value={furnishing.y} onChange={(y) => onChange(updateFurnishing(json, selection.index, { y }))} />
          <Number_
            label="turn (quarter turns)"
            value={furnishing.turn ?? 0}
            onChange={(turn) => onChange(updateFurnishing(json, selection.index, { turn: ((Math.round(turn) % 4) + 4) % 4 }))}
          />
          {furnishing.kind === 'furniture' && (
            <>
              <Number_
                label="width"
                value={furnishing.width ?? 1}
                onChange={(width) => onChange(updateFurnishing(json, selection.index, { width: Math.max(1, Math.round(width)) }))}
              />
              <Number_
                label="height"
                value={furnishing.height ?? 1}
                onChange={(height) => onChange(updateFurnishing(json, selection.index, { height: Math.max(1, Math.round(height)) }))}
              />
            </>
          )}
          {furnishing.kind === 'ornament' && (
            <Number_
              label="lift"
              value={furnishing.lift ?? 0}
              onChange={(lift) => onChange(updateFurnishing(json, selection.index, { lift }))}
            />
          )}
        </>
      )}
      {selection?.type === 'furnishing' && <button onClick={() => onChange(rotate(json, selection.index))}>Rotate ↻ (R)</button>}
      {(selection?.type === 'station' || selection?.type === 'vent' || selection?.type === 'sabotage') && (
        <p className="hint">Station, vent and sabotage points sit in a room corner: drag one into another room or corner.</p>
      )}
      {selection && (
        <button
          onClick={() => {
            onChange(remove(json, selection))
            onSelect(null)
          }}
        >
          Delete
        </button>
      )}
    </section>
  )
}
