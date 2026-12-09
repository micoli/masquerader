import { WALL_SKINS, type WallSkin } from '../../../src/shared/building/buildingSchema'

interface Props {
  ids: string[]
  current: string
  dirty: boolean
  canUndo: boolean
  status: string
  view: 'plan' | '3d'
  wallSkin: WallSkin
  onWallSkin: (skin: WallSkin) => void
  onView: (view: 'plan' | '3d') => void
  onOpen: (id: string) => void
  onCreate: () => void
  onSave: () => void
  onUndo: () => void
}

export const Toolbar = (props: Props) => {
  const { ids, current, dirty, canUndo, status, view, wallSkin, onWallSkin, onView, onOpen, onCreate, onSave, onUndo } = props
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
        Walls
        <select value={wallSkin} onChange={(e) => onWallSkin(e.target.value as WallSkin)}>
          {WALL_SKINS.map((skin) => (
            <option key={skin}>{skin}</option>
          ))}
        </select>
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
