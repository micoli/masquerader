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

const TOOLS: { tool: Tool; label: string; hint: string }[] = [
  { tool: 'select', label: 'Select', hint: 'Pick an item and drag it; arrows nudge it, R turns furniture' },
  { tool: 'room', label: 'Room', hint: 'Drag a rectangle' },
  { tool: 'corridor', label: 'Corridor', hint: 'Drag a rectangle' },
  { tool: 'furniture', label: 'Furniture', hint: 'Click to place the chosen model' },
  { tool: 'station', label: 'Task', hint: 'Click in a room: the station goes to the nearest corner' },
  { tool: 'vent', label: 'Vent', hint: 'Click in a room' },
  { tool: 'sabotage', label: 'Sabotage', hint: 'Click in a room' },
  { tool: 'spawn', label: 'Spawn', hint: 'Click in the room where players start' },
  { tool: 'erase', label: 'Erase', hint: 'Click an item to delete it' },
]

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
  const current = TOOLS.find((t) => t.tool === options.tool)

  return (
    <aside className="palette">
      <div className="tools">
        {TOOLS.map(({ tool, label }) => (
          <button key={tool} className={tool === options.tool ? 'on' : undefined} onClick={() => set({ tool })}>
            {label}
          </button>
        ))}
      </div>
      <p className="hint">{pending ? 'Click where the tray is delivered' : current?.hint}</p>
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
