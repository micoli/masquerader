import type { BuildingJson } from '../../../src/shared/building/buildingSchema'
import { isPolygonJson } from '../../../src/shared/building/geometry'
import { HANGING_LIFT } from '../../../src/shared/building/hangings'
import { isModelFit } from '../../../src/shared/building/modelUniverses'
import { CameraFields } from './CameraFields'
import { DoorTest } from './DoorTest'
import { spanOf, withDoorSpan } from './doorEdits'
import {
  placeAtSelection,
  pointsOfShape,
  rectAt,
  remove,
  renameRoom,
  replacePlace,
  retextured,
  rotate,
  type Selection,
  shapeAt,
  snapHalf,
  turned,
  updateFurnishing,
  withShape,
} from './edits'
import { FloorField } from './FloorField'
import { movedVertex, resizedRect } from './follow'
import { ModelPicker } from './ModelPicker'
import { NumberField } from './NumberField'
import { RectFields } from './RectFields'
import { TurnDial } from './TurnDial'
import { VertexFields } from './VertexFields'
import { WallsField } from './WallsField'

const typeLabel = (json: BuildingJson, selection: Selection): string => {
  if (selection.type === 'furnishing') return json.furnishings[selection.index]?.kind ?? selection.type
  if (selection.type === 'station') return `station · ${json.templates[selection.template]?.kind}`
  if (selection.type === 'sabotage') return `sabotage · ${selection.kind}`
  return selection.type
}

interface Props {
  json: BuildingJson
  selection: Selection | null
  models: string[]
  onChange: (json: BuildingJson) => void
  vertex?: number | null
  weld: boolean
  shutRoom: string | null
  onShutRoom: (room: string | null) => void
  onSelect: (selection: Selection | null) => void
}

export const Inspector = ({ json, selection, models, vertex = null, weld, shutRoom, onChange, onShutRoom, onSelect }: Props) => {
  const furnishing = selection?.type === 'furnishing' ? json.furnishings[selection.index] : undefined
  const rect = rectAt(json, selection)
  const shape = shapeAt(json, selection)
  const polygon = shape && isPolygonJson(shape) ? shape.points : undefined
  const door = selection?.type === 'door' ? json.doors[selection.index] : undefined
  const span = selection?.type === 'door' ? spanOf(json, selection.index) : undefined
  const place = selection ? placeAtSelection(json, selection) : undefined

  return (
    <div className="inspector">
      {!selection && <p className="hint">Nothing selected</p>}
      {selection && <h3>{typeLabel(json, selection)}</h3>}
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
      {selection?.type === 'room' && <DoorTest room={selection.name} shutRoom={shutRoom} onShutRoom={onShutRoom} />}
      {polygon && selection && (
        <p className="hint">
          Polygon with {polygon.length} vertices. Drag a vertex, or the dot in the middle of a side to add one; shift-click a vertex to
          remove it. Vertices snap to half a cell, or onto the sides of other shapes.
        </p>
      )}
      {polygon && selection && vertex !== null && polygon[vertex] && (
        <VertexFields
          key={`${vertex}`}
          point={polygon[vertex]}
          onChange={([x, y]) => onChange(movedVertex(json, selection, vertex, { x, y, exact: true }, weld))}
        />
      )}
      {shape && selection && (
        <>
          <FloorField floor={shape.floor} onChange={(floor) => onChange(retextured(json, selection, { floor }))} />
          <WallsField walls={shape.walls} onChange={(walls) => onChange(retextured(json, selection, { walls }))} />
        </>
      )}
      {rect && selection && (
        <button className="primary" onClick={() => onChange(withShape(json, selection, { points: pointsOfShape(rect) }))}>
          Reshape as a polygon (P)
        </button>
      )}
      {door && span && selection?.type === 'door' && (
        <>
          <p className="hint">
            Door of {door.room}, on a side {Math.round(span.length * 100) / 100} long. Drag it to slide it, drag its ends to resize it, or
            use the arrows.
          </p>
          <NumberField
            label="position"
            value={Math.round(span.start * 100) / 100}
            onChange={(start) => onChange(withDoorSpan(json, selection.index, { start }, weld))}
          />
          <NumberField
            label="width"
            value={Math.round(span.width * 100) / 100}
            onChange={(width) => onChange(withDoorSpan(json, selection.index, { width }, weld))}
          />
          <DoorTest room={door.room} shutRoom={shutRoom} onShutRoom={onShutRoom} />
        </>
      )}
      {rect && selection && <RectFields rect={rect} onChange={(next) => onChange(resizedRect(json, selection, next, weld))} />}
      {furnishing && selection?.type === 'furnishing' && (
        <>
          <div className="field">
            <span>model</span>
            <ModelPicker
              value={furnishing.model}
              models={models.filter((model) => isModelFit(model, json.universe))}
              onChange={(model) => onChange(updateFurnishing(json, selection.index, { model }))}
            />
          </div>
          {furnishing.kind === 'hanging' ? (
            <>
              <p className="hint">hangs in {furnishing.room}</p>
              <label>
                side
                <select
                  value={furnishing.side}
                  onChange={(e) => onChange(updateFurnishing(json, selection.index, { side: e.target.value as 'in' | 'out' }))}
                >
                  <option value="in">in (towards the room)</option>
                  <option value="out">out (away from the room)</option>
                </select>
              </label>
              <NumberField
                label="x"
                value={furnishing.at[0]}
                onChange={(x) => onChange(updateFurnishing(json, selection.index, { at: [x, furnishing.at[1]] }))}
              />
              <NumberField
                label="y"
                value={furnishing.at[1]}
                onChange={(y) => onChange(updateFurnishing(json, selection.index, { at: [furnishing.at[0], y] }))}
              />
              <NumberField
                label="lift"
                value={furnishing.lift ?? HANGING_LIFT}
                onChange={(lift) => onChange(updateFurnishing(json, selection.index, { lift }))}
              />
            </>
          ) : (
            <>
              <NumberField label="x" value={furnishing.x} onChange={(x) => onChange(updateFurnishing(json, selection.index, { x }))} />
              <NumberField label="y" value={furnishing.y} onChange={(y) => onChange(updateFurnishing(json, selection.index, { y }))} />
              <TurnDial turn={furnishing.turn ?? 0} withLabel onChange={(turn) => onChange(turned(json, selection.index, turn))} />
            </>
          )}
          {furnishing.kind === 'furniture' && (
            <>
              <NumberField
                label="width"
                value={furnishing.width ?? 1}
                onChange={(width) => onChange(updateFurnishing(json, selection.index, { width: Math.max(1, Math.round(width)) }))}
              />
              <NumberField
                label="height"
                value={furnishing.height ?? 1}
                onChange={(height) => onChange(updateFurnishing(json, selection.index, { height: Math.max(1, Math.round(height)) }))}
              />
            </>
          )}
          {furnishing.kind === 'ornament' && (
            <NumberField
              label="lift"
              value={furnishing.lift ?? 0}
              onChange={(lift) => onChange(updateFurnishing(json, selection.index, { lift }))}
            />
          )}
        </>
      )}
      {selection?.type === 'furnishing' && <button onClick={() => onChange(rotate(json, selection.index))}>Rotate ↻ (R)</button>}
      {selection?.type === 'camera' && <CameraFields json={json} index={selection.index} onChange={onChange} />}
      {place && selection && (
        <>
          <NumberField label="x" value={place.x} onChange={(x) => onChange(replacePlace(json, selection, { ...place, x: snapHalf(x) }))} />
          <NumberField label="y" value={place.y} onChange={(y) => onChange(replacePlace(json, selection, { ...place, y: snapHalf(y) }))} />
          {selection.type !== 'vent' && (
            <TurnDial turn={place.turn ?? 0} withLabel onChange={(turn) => onChange(replacePlace(json, selection, { ...place, turn }))} />
          )}
          <p className="hint">Players use a station from the cell in front of its prop.</p>
        </>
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
    </div>
  )
}
