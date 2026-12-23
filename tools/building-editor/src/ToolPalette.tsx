import { Fragment } from 'react'
import type { Universe } from '../../../src/shared/building/buildingSchema'
import { isModelFit } from '../../../src/shared/building/modelUniverses'
import type { SabotageKind, TaskKind } from '../../../src/shared/core/types'
import { isFitFor } from '../../../src/shared/rules/taskKinds'
import { SABOTAGE_KINDS } from './edits'
import { isPlaceable } from './geometry'
import { ModelPicker } from './ModelPicker'
import { TurnDial } from './TurnDial'
import type { Tool, ToolOptions } from './tools'

interface Props {
  universe: Universe
  options: ToolOptions
  models: string[]
  pending: boolean
  onChange: (options: ToolOptions) => void
}

interface ToolInfo {
  tool: Tool
  label: string
  icon: string
  hint: string
}

const GROUPS: { title: string; tools: ToolInfo[] }[] = [
  {
    title: 'Edit',
    tools: [
      {
        tool: 'select',
        label: 'Select',
        icon: '↖',
        hint: 'Click an item to select it, drag it to move it. A room or corridor never moves as a whole: drag its purple handles to resize it, or press P to edit its walls vertex by vertex (drag a vertex, drag the dot on a side to add one, shift-click a vertex to remove it). Click a vertex, a door end or a resize handle to select it, then arrows move it. Placing or dropping something near a cell edge picks the neighbouring cell where it fits. Arrows nudge by a cell (half a cell with Shift; blocked cells are skipped), R turns by a quarter, Delete removes, right-click to duplicate or delete.',
      },
      {
        tool: 'erase',
        label: 'Erase',
        icon: '✕',
        hint: 'Click anything to delete it: the red square shows the cell. Undo with Ctrl/Cmd+Z.',
      },
    ],
  },
  {
    title: 'Structure',
    tools: [
      {
        tool: 'room',
        label: 'Room',
        icon: '▭',
        hint: 'Drag a rectangle on the empty floor. Rooms cannot overlap. Then select it: drag a vertex or the dot on a side to reshape it.',
      },
      {
        tool: 'door',
        label: 'Door',
        icon: '⌂',
        hint: 'Click next to a side of a room, where it meets a corridor or another room: a one cell door is added. Select a door to delete it.',
      },
      {
        tool: 'corridor',
        label: 'Corridor',
        icon: '═',
        hint: 'Drag a rectangle to link rooms. A corridor already covered by another one is refused.',
      },
    ],
  },
  {
    title: 'Objects',
    tools: [
      {
        tool: 'furniture',
        label: 'Furniture',
        icon: '▣',
        hint: 'Pick a model and click to place it, on a cell or half a cell. Paintings hang on the first row or column of a room.',
      },
    ],
  },
  {
    title: 'Gameplay',
    tools: [
      {
        tool: 'station',
        label: 'Task',
        icon: '✓',
        hint: 'Click the cell of the prop. It faces the chosen direction (R turns it) and players use it from the cell in front, which must be in a room.',
      },
      {
        tool: 'vent',
        label: 'Vent',
        icon: '◍',
        hint: 'Click a cell inside a room. Vents of the same passage are linked.',
      },
      {
        tool: 'sabotage',
        label: 'Sabotage',
        icon: '⚡',
        hint: 'Click the cell of the prop. It faces the chosen direction (R turns it).',
      },
      {
        tool: 'spawn',
        label: 'Spawn',
        icon: '★',
        hint: 'Click in the room where players start.',
      },
      {
        tool: 'screen',
        label: 'Screen',
        icon: '📺',
        hint: 'Click the cell of the screen. It faces the chosen direction (R turns it) and players watch the cameras from the cell in front.',
      },
      {
        tool: 'camera',
        label: 'Camera',
        icon: '◉',
        hint: 'Click next to a wall of a room: the camera hangs on it and takes the next index. Select it to set its direction, sweep and index.',
      },
    ],
  },
]

export const TOOL_KEYS = GROUPS.flatMap((group) => group.tools.map((info) => info.tool))

const KINDS: TaskKind[] = [
  'wires',
  'swipe',
  'keypad',
  'targets',
  'transfer',
  'delivery',
  'mice',
  'cups',
  'piano',
  'champagne',
  'masks',
  'candelabra',
  'oscilloscope',
  'books',
  'laser',
  'rings',
  'morse',
  'vials',
  'codex',
  'robot',
  'levers',
]

// A model every universe may use.
const FALLBACK_MODEL = 'chair'

const kindsOf = (universe: Universe): TaskKind[] => KINDS.filter((kind) => isFitFor(kind, universe))

export const withFittingKind = (options: ToolOptions, universe: Universe | undefined): ToolOptions => {
  if (!universe) return options
  const kind = isFitFor(options.kind, universe) ? options.kind : kindsOf(universe)[0]!
  const model = isModelFit(options.model, universe) ? options.model : FALLBACK_MODEL
  if (kind === options.kind && model === options.model) return options
  return { ...options, kind, model }
}

export const ToolPalette = ({ universe, options, models, pending, onChange }: Props) => {
  const set = (changes: Partial<ToolOptions>) => onChange({ ...options, ...changes })
  const toolFields = () => (
    <div className="tool-fields">
      {options.tool === 'station' && (
        <label>
          Task
          <select value={options.kind} onChange={(e) => set({ kind: e.target.value as TaskKind })}>
            {kindsOf(universe).map((kind) => (
              <option key={kind}>{kind}</option>
            ))}
          </select>
        </label>
      )}
      {options.tool === 'sabotage' && (
        <label>
          Sabotage
          <select value={options.sabotage} onChange={(e) => set({ sabotage: e.target.value as SabotageKind })}>
            {SABOTAGE_KINDS.map((kind) => (
              <option key={kind}>{kind}</option>
            ))}
          </select>
        </label>
      )}
      {options.tool === 'vent' && (
        <label>
          Passage
          <input type="number" min={0} value={options.passage} onChange={(e) => set({ passage: Math.max(0, Number(e.target.value)) })} />
        </label>
      )}
      {(options.tool === 'furniture' || options.tool === 'station' || options.tool === 'sabotage' || options.tool === 'screen') && (
        <TurnDial turn={options.turn} withLabel={false} onChange={(turn) => set({ turn })} />
      )}
      {options.tool === 'furniture' && (
        <ModelPicker
          value={options.model}
          models={models.filter((model) => isPlaceable(model) && isModelFit(model, universe))}
          onChange={(model) => set({ model })}
        />
      )}
    </div>
  )
  const current = GROUPS.flatMap((group) => group.tools).find((info) => info.tool === options.tool)

  return (
    <div className="tool-palette">
      {GROUPS.map(({ title, tools }) => (
        <section key={title}>
          <h3>{title}</h3>
          <div className="tools">
            {tools.map(({ tool, label, icon }) => (
              <Fragment key={tool}>
                <button className={tool === options.tool ? 'on' : undefined} onClick={() => set({ tool })}>
                  <span className="icon">{icon}</span>
                  {label}
                  {'1234567890'[TOOL_KEYS.indexOf(tool)] && <kbd>{'1234567890'[TOOL_KEYS.indexOf(tool)]}</kbd>}
                </button>
                {tool === options.tool && toolFields()}
              </Fragment>
            ))}
          </div>
        </section>
      ))}
      <p className="help">
        <strong>{current?.label}</strong>
        {pending ? 'Now click where the tray is delivered. Esc cancels.' : current?.hint}
      </p>
    </div>
  )
}
