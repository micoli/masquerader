import type { SabotageKind, TaskKind } from '../../../src/shared/core/types'
import { SABOTAGE_KINDS } from './edits'
import { isPlaceable } from './geometry'
import type { Tool, ToolOptions } from './tools'

interface Props {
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
        hint: 'Click an item to select it. Drag it to move it; drag the purple handles of a selected room or corridor to resize it. Arrows nudge, R turns furniture, Delete removes.',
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
      { tool: 'room', label: 'Room', icon: '▭', hint: 'Drag a rectangle on the empty floor. Rooms cannot overlap.' },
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
        hint: 'Pick a model below and click to place it. Paintings hang on the first row or column of a room.',
      },
    ],
  },
  {
    title: 'Gameplay',
    tools: [
      { tool: 'station', label: 'Task', icon: '✓', hint: 'Click in a room: the station goes to the nearest corner. One item per corner.' },
      { tool: 'vent', label: 'Vent', icon: '◍', hint: 'Click in a room. Vents of the same passage are linked.' },
      { tool: 'sabotage', label: 'Sabotage', icon: '⚡', hint: 'Click in a room: the point goes to the nearest corner.' },
      { tool: 'spawn', label: 'Spawn', icon: '★', hint: 'Click in the room where players start.' },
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

export const ToolPalette = ({ options, models, pending, onChange }: Props) => {
  const set = (changes: Partial<ToolOptions>) => onChange({ ...options, ...changes })
  const current = GROUPS.flatMap((group) => group.tools).find((info) => info.tool === options.tool)

  return (
    <aside className="palette">
      {GROUPS.map(({ title, tools }) => (
        <section key={title}>
          <h3>{title}</h3>
          <div className="tools">
            {tools.map(({ tool, label, icon }) => (
              <button key={tool} className={tool === options.tool ? 'on' : undefined} onClick={() => set({ tool })}>
                <span className="icon">{icon}</span>
                {label}
                <kbd>{TOOL_KEYS.indexOf(tool) + 1}</kbd>
              </button>
            ))}
          </div>
        </section>
      ))}
      <p className="help">
        <strong>{current?.label}</strong>
        {pending ? 'Now click where the tray is delivered. Esc cancels.' : current?.hint}
      </p>
      {options.tool === 'station' && (
        <label>
          Task
          <select value={options.kind} onChange={(e) => set({ kind: e.target.value as TaskKind })}>
            {KINDS.map((kind) => (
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
      {options.tool === 'furniture' && (
        <>
          <label>
            Turn
            <select value={options.turn} onChange={(e) => set({ turn: Number(e.target.value) })}>
              {['south', 'east', 'north', 'west'].map((name, turn) => (
                <option key={name} value={turn}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <ul className="models">
            {models.filter(isPlaceable).map((model) => (
              <li key={model}>
                <button className={model === options.model ? 'on' : undefined} onClick={() => set({ model })}>
                  {model}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </aside>
  )
}
