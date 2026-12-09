interface Props {
  ids: string[]
  current: string
  dirty: boolean
  canUndo: boolean
  status: string
  onOpen: (id: string) => void
  onCreate: () => void
  onSave: () => void
  onUndo: () => void
}

export const Toolbar = ({ ids, current, dirty, canUndo, status, onOpen, onCreate, onSave, onUndo }: Props) => (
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
    <span className="status">{status}</span>
  </header>
)
