import { useCallback, useEffect, useMemo, useState } from 'react'
import { checkBuilding } from '../../../src/shared/building/buildingCheck'
import type { PlaceJson } from '../../../src/shared/building/buildingSchema'
import { listBuildings, listModels, loadBuilding, saveBuilding } from './api'
import { blankBuilding, move, remove, rotate, type Selection } from './edits'
import { compiled } from './geometry'
import { Inspector } from './Inspector'
import { IssuesPanel } from './IssuesPanel'
import { Legend } from './Legend'
import { MapCanvas } from './MapCanvas'
import { MapView3D } from './MapView3D'
import { Preview3D } from './Preview3D'
import { StructurePanel } from './StructurePanel'
import { Toolbar } from './Toolbar'
import { TOOL_KEYS, ToolPalette } from './ToolPalette'
import type { Outcome, ToolOptions } from './tools'
import { useDraft } from './useDraft'

const INITIAL: ToolOptions = { tool: 'select', model: 'chair', turn: 0, kind: 'wires', sabotage: 'lights', passage: 0 }
const ARROWS: Record<string, { x: number; y: number }> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
}
const NAME = /^[a-z][a-z0-9-]{0,31}$/

const problemsOf = (json: Parameters<typeof checkBuilding>[0]): string[] => {
  try {
    return checkBuilding(json)
  } catch (error) {
    return [`Invalid building: ${error instanceof Error ? error.message : error}`]
  }
}

export const App = () => {
  const draft = useDraft()
  const { json } = draft
  const [ids, setIds] = useState<string[]>([])
  const [models, setModels] = useState<string[]>([])
  const [options, setOptions] = useState<ToolOptions>(INITIAL)
  const [selection, setSelection] = useState<Selection | null>(null)
  const [pending, setPending] = useState<PlaceJson | null>(null)
  const [status, setStatus] = useState('')
  const [view, setView] = useState<'plan' | '3d'>('plan')

  const open = useCallback(
    async (id: string) => {
      try {
        draft.load(await loadBuilding(id))
        setSelection(null)
        setPending(null)
        setStatus(`${id} loaded`)
      } catch (error) {
        setStatus(String(error))
      }
    },
    [draft.load],
  )

  useEffect(() => {
    listModels().then(setModels)
    listBuildings().then((found) => {
      setIds(found)
      const first = found.includes('manor') ? 'manor' : found[0]
      if (first) void open(first)
    })
  }, [open])

  const built = useMemo(() => (json ? compiled(json) : null), [json])
  const issues = useMemo(() => (json ? problemsOf(json) : []), [json])

  const apply = useCallback(
    ({ json: next, selection: picked, pending: waiting, status: message }: Outcome) => {
      draft.change(next)
      if (picked !== undefined) setSelection(picked)
      if (waiting !== undefined) setPending(waiting)
      if (message) setStatus(message)
    },
    [draft.change],
  )

  const guard = () => !draft.dirty || window.confirm('Discard the unsaved changes?')

  const save = async () => {
    if (!json) return
    try {
      await saveBuilding(json)
      draft.markSaved()
      setStatus(issues.length ? 'Saved, but the building still has problems' : 'Saved')
    } catch (error) {
      setStatus(String(error))
    }
  }

  const create = () => {
    if (!guard()) return
    const id = window.prompt('Id of the new building (lowercase letters, digits and dashes)')?.trim()
    if (!id) return
    if (!NAME.test(id) || ids.includes(id)) return setStatus('Invalid or already used id')
    draft.load(blankBuilding(id))
    setIds([...ids, id])
    setSelection(null)
    setStatus(`${id} created: save it to write the file`)
  }

  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement) return
      if ((event.metaKey || event.ctrlKey) && event.key === 'z') {
        event.preventDefault()
        return draft.undo()
      }
      if (event.key === 'Escape') {
        setPending(null)
        setSelection(null)
        return setOptions((current) => ({ ...current, tool: 'select' }))
      }
      const tool = TOOL_KEYS[Number(event.key) - 1]
      if (tool && !event.metaKey && !event.ctrlKey) return setOptions((current) => ({ ...current, tool }))
      if (!json) return
      if ((event.key === 'Delete' || event.key === 'Backspace') && selection) {
        draft.change(remove(json, selection))
        return setSelection(null)
      }
      const step = ARROWS[event.key]
      if (step && selection && selection.type !== 'station' && selection.type !== 'vent' && selection.type !== 'sabotage') {
        event.preventDefault()
        return draft.change(move(json, selection, step.x, step.y))
      }
      if (event.key.toLowerCase() !== 'r') return
      if (selection?.type === 'furnishing') return draft.change(rotate(json, selection.index))
      setOptions((current) => ({ ...current, turn: (current.turn + 1) % 4 }))
    }
    window.addEventListener('keydown', press)
    return () => window.removeEventListener('keydown', press)
  }, [draft.undo, draft.change, json, selection])

  if (!json) return <p className="loading">{status || 'Loading…'}</p>

  return (
    <div className="editor">
      <Toolbar
        ids={ids}
        current={json.id}
        dirty={draft.dirty}
        canUndo={draft.canUndo}
        status={status}
        view={view}
        onView={setView}
        wallSkin={json.wallSkin}
        onWallSkin={(wallSkin) => draft.change({ ...json, wallSkin })}
        onOpen={(id) => guard() && void open(id)}
        onCreate={create}
        onSave={save}
        onUndo={draft.undo}
      />
      <ToolPalette options={options} models={models} pending={!!pending} onChange={setOptions} />
      <main className={view === '3d' ? 'stage full' : 'stage'}>
        {view === 'plan' ? (
          <MapCanvas
            json={json}
            built={built}
            options={options}
            selection={selection}
            pending={pending}
            onOutcome={apply}
            onSelect={setSelection}
          />
        ) : (
          <MapView3D
            json={json}
            built={built}
            options={options}
            selection={selection}
            pending={pending}
            onOutcome={apply}
            onSelect={setSelection}
          />
        )}
      </main>
      <Legend json={json} />
      <div className="side">
        <IssuesPanel issues={issues} />
        {view === 'plan' && <Preview3D built={built} />}
        <StructurePanel json={json} selection={selection} onChange={draft.change} onSelect={setSelection} />
        <Inspector json={json} selection={selection} models={models} onChange={draft.change} onSelect={setSelection} />
      </div>
    </div>
  )
}
