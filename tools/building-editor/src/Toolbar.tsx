interface Props {
  ids: string[]
  current: string
  dirty: boolean
  canUndo: boolean
  status: string
  view: 'plan' | '3d'
  onView: (view: 'plan' | '3d') => void
  onOpen: (id: string) => void
  onCreate: () => void
  onSave: () => void
  onUndo: () => void
}

export const Toolbar = ({ ids, current, dirty, canUndo, status, view, onView, onOpen, onCreate, onSave, onUndo }: Props) => (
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
