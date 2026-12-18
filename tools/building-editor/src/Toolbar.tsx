import { type PlayerRange, SKINS_OF_UNIVERSE, UNIVERSES, type Universe, type WallSkin } from '../../../src/shared/building/buildingSchema'

interface Props {
  ids: string[]
  current: string
  dirty: boolean
  canUndo: boolean
  status: string
  view: 'plan' | '3d'
  universe: Universe
  onUniverse: (universe: Universe) => void
  wallSkin: WallSkin
  onWallSkin: (skin: WallSkin) => void
  players?: PlayerRange
  onPlayers: (players: PlayerRange | undefined) => void
  enabled: boolean
  onEnabled: (enabled: boolean) => void
  onView: (view: 'plan' | '3d') => void
  onOpen: (id: string) => void
  onCreate: () => void
  onSave: () => void
  onUndo: () => void
}

export const Toolbar = (props: Props) => {
  const {
    ids,
    current,
    dirty,
    canUndo,
    status,
    view,
    universe,
    onUniverse,
    wallSkin,
    onWallSkin,
    players,
    onPlayers,
    enabled,
    onEnabled,
    onView,
    onOpen,
    onCreate,
    onSave,
    onUndo,
  } = props
  return (
    <header className="toolbar">
      <select value={current} onChange={(e) => onOpen(e.target.value)}>
        {ids.map((id) => (
          <option key={id}>{id}</option>
        ))}
      </select>
      <button onClick={onCreate}>New</button>
      <button onClick={onUndo} disabled={!canUndo}>
        Undo
      </button>
      <button className="primary" onClick={onSave} disabled={!dirty}>
        Save{dirty ? ' *' : ''}
      </button>
      <label>
        Universe
        <select value={universe} onChange={(e) => onUniverse(e.target.value as Universe)}>
          {UNIVERSES.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </label>
      <label>
        Players
        <input
          type="number"
          min={1}
          value={players?.min ?? ''}
          onChange={(e) =>
            onPlayers(e.target.value ? { min: Number(e.target.value), max: players?.max ?? Number(e.target.value) } : undefined)
          }
        />
        –
        <input
          type="number"
          min={1}
          value={players?.max ?? ''}
          disabled={!players}
          onChange={(e) => players && onPlayers({ min: players.min, max: Number(e.target.value) })}
        />
      </label>
      <label>
        Walls
        <select value={wallSkin} onChange={(e) => onWallSkin(e.target.value as WallSkin)}>
          {UNIVERSES.map((name) => (
            <optgroup key={name} label={name}>
              {SKINS_OF_UNIVERSE[name].walls.map((skin) => (
                <option key={skin}>{skin}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>
      <label title="A disabled building is only offered in development">
        <input type="checkbox" checked={enabled} onChange={(e) => onEnabled(e.target.checked)} />
        {enabled ? 'Enabled' : 'Disabled'}
      </label>
      <div className="views">
        {(['plan', '3d'] as const).map((name) => (
          <button key={name} className={view === name ? 'on' : undefined} onClick={() => onView(name)}>
            {name === 'plan' ? 'Plan' : '3D'}
          </button>
        ))}
      </div>
      <span className="status">{status}</span>
      {view === '3d' && <span className="status">Right-drag turns, wheel zooms, middle-drag pans</span>}
    </header>
  )
}
