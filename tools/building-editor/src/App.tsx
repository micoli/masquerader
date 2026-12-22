import { useCallback, useEffect, useMemo, useState } from 'react'
import { checkBuilding } from '../../../src/shared/building/buildingCheck'
import type { PlaceJson } from '../../../src/shared/building/buildingSchema'
import { QUARTER_TURN, wrapTurn } from '../../../src/shared/building/furnish'
import { isPolygonJson } from '../../../src/shared/building/geometry'
import { listBuildings, listModels, loadBuilding, saveBuilding } from './api'
import { BuildingFields } from './BuildingFields'
import type { DoorEnd } from './doorEdits'
import { nudged, nudgedDoorEnd } from './doorEdits'
import {
  blankBuilding,
  type Handle,
  pointsOfShape,
  remove,
  rotate,
  type Selection,
  shapeAt,
  turnPlace,
  withEnabled,
  withPlayers,
  withShape,
} from './edits'
import { compiled } from './geometry'
import { Inspector } from './Inspector'
import { IssuesPanel } from './IssuesPanel'
import { Legend } from './Legend'
import { MapCanvas } from './MapCanvas'
import { MapView3D } from './MapView3D'
import { Pane } from './Pane'
import { Preview3D } from './Preview3D'
import { idInPath, showInPath } from './route'
import { SnapOptions } from './SnapOptions'
import { Splitter } from './Splitter'
import { StructurePanel } from './StructurePanel'
import { TabbedPane } from './TabbedPane'
import { Toolbar } from './Toolbar'
import { TOOL_KEYS, ToolPalette, withFittingKind } from './ToolPalette'
import type { Cell, Outcome, ToolOptions } from './tools'
import { useDraft } from './useDraft'
import { useStoredState } from './useStoredState'
import { nudgedHandle, nudgedVertex } from './vertexEdits'

const INITIAL: ToolOptions = { tool: 'select', model: 'chair', turn: 0, kind: 'wires', sabotage: 'lights', passage: 0 }
const ARROWS: Record<string, { x: number; y: number }> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
}
const LAYOUT_KEY = 'masquerader.building-editor.layout'
const COLLAPSED_WIDTH = 36
const LAYOUT = {
  palette: 208,
  side: 352,
  legend: 144,
  preview: 256,
  inGame: false,
  sideTab: 'selection',
  statusTab: 'issues',
  collapsed: {} as Record<string, boolean>,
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
  const [layout, patchLayout] = useStoredState(LAYOUT_KEY, LAYOUT)
  const { collapsed } = layout
  const [snap, patchSnap] = useStoredState('building-editor:snap', { halfOnly: false, weld: true })
  const toggle = (id: string) => patchLayout({ collapsed: { ...collapsed, [id]: !collapsed[id] } })
  const { json } = draft
  const [ids, setIds] = useState<string[]>([])
  const [flash, setFlash] = useState<Cell | null>(null)
  const [models, setModels] = useState<string[]>([])
  const [chosen, setOptions] = useState<ToolOptions>(INITIAL)
  const options = useMemo(() => withFittingKind(chosen, json?.universe), [chosen, json?.universe])
  const [selection, setSelection] = useState<Selection | null>(null)
  const [vertex, setVertex] = useState<number | null>(null)
  const [doorEnd, setDoorEnd] = useState<DoorEnd | null>(null)
  const [handle, setHandle] = useState<Handle | null>(null)
  const [pending, setPending] = useState<PlaceJson | null>(null)
  const [status, setStatus] = useState('')
  const [testedRoom, setTestedRoom] = useState<string | null>(null)
  const [view, setView] = useState<'plan' | '3d'>('plan')

  const open = useCallback(
    async (id: string, mode: 'push' | 'replace' = 'push') => {
      try {
        draft.load(await loadBuilding(id))
        showInPath(id, mode)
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
      const requested = idInPath()
      const first = found.includes(requested) ? requested : found.includes('manor') ? 'manor' : found[0]
      if (first) void open(first, 'replace')
    })
  }, [open])

  const currentId = json?.id
  const dirty = draft.dirty
  useEffect(() => {
    const follow = () => {
      const id = idInPath()
      if (!id || id === currentId) return
      if (dirty && !window.confirm('Discard the unsaved changes?')) return currentId ? showInPath(currentId, 'push') : undefined
      void open(id, 'replace')
    }
    window.addEventListener('popstate', follow)
    return () => window.removeEventListener('popstate', follow)
  }, [open, currentId, dirty])

  const built = useMemo(() => (json ? compiled(json) : null), [json])
  const issues = useMemo(() => (json ? problemsOf(json) : []), [json])

  const apply = useCallback(
    ({ json: next, selection: picked, pending: waiting, status: message }: Outcome) => {
      draft.change(next)
      if (picked !== undefined) {
        setSelection(picked)
        setVertex(null)
        setDoorEnd(null)
        setHandle(null)
      }
      if (waiting !== undefined) setPending(waiting)
      if (message) setStatus(message)
    },
    [draft.change],
  )

  const select = (next: Selection | null) => {
    setSelection(next)
    setVertex(null)
    setDoorEnd(null)
    setHandle(null)
  }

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
    showInPath(id, 'push')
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
        setVertex(null)
        setDoorEnd(null)
        setHandle(null)
        return setOptions((current) => ({ ...current, tool: 'select' }))
      }
      const tool = TOOL_KEYS['1234567890'.indexOf(event.key)]
      if (tool && !event.metaKey && !event.ctrlKey) return setOptions((current) => ({ ...current, tool }))
      if (!json) return
      if ((event.key === 'Delete' || event.key === 'Backspace') && selection) {
        draft.change(remove(json, selection))
        return setSelection(null)
      }
      const step = layout.inGame ? undefined : ARROWS[event.key]
      if (step && selection && handle) {
        event.preventDefault()
        return draft.change(nudgedHandle(json, selection, handle, step, event.shiftKey, snap.halfOnly, snap.weld))
      }
      if (step && selection?.type === 'door' && doorEnd) {
        event.preventDefault()
        return draft.change(nudgedDoorEnd(json, selection.index, doorEnd, step, event.shiftKey, snap.weld))
      }
      if (step && selection && vertex !== null) {
        event.preventDefault()
        return draft.change(nudgedVertex(json, selection, vertex, step, event.shiftKey, snap.halfOnly, snap.weld))
      }
      if (step && selection) {
        event.preventDefault()
        return draft.change(nudged(json, selection, step, event.shiftKey, snap.weld))
      }
      const shape = shapeAt(json, selection)
      if (event.key.toLowerCase() === 'p' && selection && shape && !isPolygonJson(shape)) {
        return draft.change(withShape(json, selection, { points: pointsOfShape(shape) }))
      }
      if (event.key.toLowerCase() !== 'r') return
      if (selection?.type === 'furnishing') return draft.change(rotate(json, selection.index))
      if (selection && ['station', 'sabotage', 'screen', 'camera'].includes(selection.type)) return draft.change(turnPlace(json, selection))
      setOptions((current) => ({ ...current, turn: wrapTurn(current.turn + QUARTER_TURN) }))
    }
    window.addEventListener('keydown', press)
    return () => window.removeEventListener('keydown', press)
  }, [draft.undo, draft.change, json, selection, vertex, doorEnd, handle, snap.halfOnly, snap.weld, layout.inGame])

  const selectedRoom =
    selection?.type === 'door' ? json?.doors[selection.index]?.room : selection?.type === 'room' ? selection.name : undefined
  const shutRoom = selectedRoom && selectedRoom === testedRoom ? testedRoom : null
  const testDoor = (room: string | null) => {
    setTestedRoom(room)
    if (room && view === 'plan' && collapsed.preview) toggle('preview')
  }

  if (!json) return <p className="loading">{status || 'Loading…'}</p>

  return (
    <div
      className="editor"
      style={{
        gridTemplateColumns: `${collapsed.palette ? COLLAPSED_WIDTH : layout.palette}px 6px 1fr 6px ${layout.side}px`,
        gridTemplateRows: `auto 1fr 6px ${collapsed.legend ? 'auto' : `${layout.legend}px`}`,
      }}
    >
      <Toolbar
        ids={ids}
        current={json.id}
        dirty={draft.dirty}
        canUndo={draft.canUndo}
        status={status}
        view={view}
        onView={setView}
        universe={json.universe}
        onUniverse={(universe) => draft.change({ ...json, universe })}
        wallSkin={json.wallSkin}
        onWallSkin={(wallSkin) => draft.change({ ...json, wallSkin })}
        players={json.players}
        onPlayers={(players) => draft.change(withPlayers(json, players))}
        enabled={json.enabled !== false}
        onEnabled={(enabled) => draft.change(withEnabled(json, enabled))}
        onOpen={(id) => guard() && void open(id)}
        onCreate={create}
        onSave={save}
        onUndo={draft.undo}
      />
      <Pane title="Tools" className="palette" collapsed={!!collapsed.palette} onToggle={() => toggle('palette')}>
        <ToolPalette universe={json.universe} options={options} models={models} pending={!!pending} onChange={setOptions} />
      </Pane>
      {!collapsed.palette && (
        <Splitter axis="x" area="split-l" value={layout.palette} min={140} max={480} onChange={(palette) => patchLayout({ palette })} />
      )}
      <main className={view === '3d' ? 'stage full' : 'stage map'}>
        {view === 'plan' ? (
          <MapCanvas
            json={json}
            built={built}
            moved={draft.moved}
            options={{ ...options, halfOnly: snap.halfOnly, weld: snap.weld }}
            selection={selection}
            pending={pending}
            flash={flash}
            vertex={vertex}
            onVertex={setVertex}
            doorEnd={doorEnd}
            onDoorEnd={setDoorEnd}
            handle={handle}
            onHandle={setHandle}
            onOutcome={apply}
            onSelect={select}
          >
            <SnapOptions
              halfOnly={snap.halfOnly}
              onHalfOnly={(halfOnly) => patchSnap({ halfOnly })}
              weld={snap.weld}
              onWeld={(weld) => patchSnap({ weld })}
            />
          </MapCanvas>
        ) : (
          <MapView3D
            json={json}
            built={built}
            options={{ ...options, halfOnly: snap.halfOnly, weld: snap.weld }}
            selection={selection}
            pending={pending}
            shutRoom={shutRoom}
            onOutcome={apply}
            onSelect={select}
          />
        )}
      </main>
      {!collapsed.legend && (
        <Splitter
          axis="y"
          area="split-b"
          grow={-1}
          value={layout.legend}
          min={48}
          max={480}
          onChange={(legend) => patchLayout({ legend })}
        />
      )}
      <Pane title="Legend" className="legend-pane" collapsed={!!collapsed.legend} onToggle={() => toggle('legend')}>
        <Legend json={json} />
      </Pane>
      <Splitter axis="x" area="split-r" grow={-1} value={layout.side} min={220} max={720} onChange={(side) => patchLayout({ side })} />
      <div className="side">
        {view === 'plan' && (
          <Pane title="3D preview" collapsed={!!collapsed.preview} onToggle={() => toggle('preview')}>
            <Preview3D
              built={built}
              height={layout.preview}
              shutRoom={shutRoom}
              inGame={layout.inGame}
              onInGame={(inGame) => patchLayout({ inGame })}
            />
            <Splitter axis="y" value={layout.preview} min={96} max={720} onChange={(preview) => patchLayout({ preview })} />
          </Pane>
        )}
        <TabbedPane
          active={layout.statusTab}
          collapsed={!!collapsed.issues}
          onSelect={(statusTab) => patchLayout({ statusTab })}
          onToggle={() => toggle('issues')}
          tabs={[
            {
              id: 'issues',
              title: issues.length ? `${issues.length} problem${issues.length > 1 ? 's' : ''}` : 'Playable',
              className: issues.length ? 'bad' : undefined,
              content: <IssuesPanel issues={issues} onHover={setFlash} />,
            },
            { id: 'building', title: 'Building', content: <BuildingFields json={json} onChange={draft.change} /> },
          ]}
        />
        <TabbedPane
          active={layout.sideTab}
          collapsed={!!collapsed.inspector}
          onSelect={(sideTab) => patchLayout({ sideTab })}
          onToggle={() => toggle('inspector')}
          tabs={[
            {
              id: 'selection',
              title: 'Selection',
              content: (
                <Inspector
                  weld={snap.weld}
                  json={json}
                  selection={selection}
                  models={models}
                  vertex={vertex}
                  shutRoom={shutRoom}
                  onShutRoom={testDoor}
                  onChange={draft.change}
                  onSelect={setSelection}
                />
              ),
            },
            {
              id: 'structure',
              title: 'Rooms and corridors',
              content: <StructurePanel json={json} selection={selection} onChange={draft.change} onSelect={setSelection} />,
            },
          ]}
        />
      </div>
    </div>
  )
}
