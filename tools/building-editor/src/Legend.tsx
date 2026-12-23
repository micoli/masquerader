import type { BuildingJson } from '../../../src/shared/building/buildingSchema'
import { colourOf } from './geometry'

const ENTRIES: { label: string; mark: string; colour: string; className?: string }[] = [
  { label: 'Wires', mark: 'W', colour: '#ffd60a', className: 'dot' },
  { label: 'Swipe card', mark: 'S', colour: '#ffd60a', className: 'dot' },
  { label: 'Safe keypad', mark: 'K', colour: '#ffd60a', className: 'dot' },
  { label: 'Butterflies', mark: 'T', colour: '#ffd60a', className: 'dot' },
  { label: 'Gramophone', mark: 'G', colour: '#ffd60a', className: 'dot' },
  { label: 'Tray delivery', mark: 'D', colour: '#ffd60a', className: 'dot' },
  { label: 'Mice', mark: 'M', colour: '#ffd60a', className: 'dot' },
  { label: 'Ring under cloches', mark: 'C', colour: '#ffd60a', className: 'dot' },
  { label: 'Piano', mark: 'P', colour: '#ffd60a', className: 'dot' },
  { label: 'Champagne', mark: 'H', colour: '#ffd60a', className: 'dot' },
  { label: 'Masks', mark: 'A', colour: '#ffd60a', className: 'dot' },
  { label: 'Vent (passage no.)', mark: '0', colour: '#9aa0b4', className: 'dot' },
  { label: 'Lights sabotage', mark: 'L', colour: '#ff4d4d', className: 'dot' },
  { label: 'Boiler sabotage', mark: 'B', colour: '#ff4d4d', className: 'dot' },
  { label: 'Communications sabotage', mark: 'C', colour: '#ff4d4d', className: 'dot' },
  { label: 'Screen', mark: 'TV', colour: '#38bdf8', className: 'dot' },
  { label: 'Beacon', mark: 'BC', colour: '#a78bfa', className: 'dot' },
  { label: 'Elder sign', mark: 'ES', colour: '#4ade80', className: 'dot' },
  { label: 'Camera (index) and its sweep', mark: '1', colour: '#38bdf8', className: 'dot' },
  { label: 'Door', mark: '', colour: '#ff9f43' },
  { label: 'Spawn', mark: '★', colour: '#34d399', className: 'dot' },
  { label: 'Selected', mark: '', colour: 'transparent', className: 'ring' },
  { label: 'Floor', mark: '', colour: '#7a4e33' },
  { label: 'Room outline', mark: '', colour: 'transparent' },
]

export const Legend = ({ json }: { json: BuildingJson }) => {
  const models = [...new Set(json.furnishings.map((item) => item.model))].sort()

  return (
    <div className="legend">
      <section>
        <h3>Legend</h3>
        <ul>
          {ENTRIES.map(({ label, mark, colour, className }) => (
            <li key={label}>
              <i className={className} style={{ background: colour }}>
                {mark}
              </i>
              {label}
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h3>Furniture (squares block the way, round faded marks are rugs and paintings)</h3>
        <ul>
          {models.map((model) => (
            <li key={model}>
              <i style={{ background: colourOf(model) }} />
              {model}
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
