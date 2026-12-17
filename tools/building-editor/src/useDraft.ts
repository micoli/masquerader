import { useCallback, useState } from 'react'
import type { BuildingJson } from '../../../src/shared/building/buildingSchema'
import { framed, type Shift } from './bounds'
import { allPolygons } from './edits'
import { keptFloor } from './keptFloor'

interface Past {
  json: BuildingJson
  shift: Shift
}

interface Draft {
  json: BuildingJson | null
  past: Past[]
  saved: string
  // How far the last change moved the building, for the view to follow; `id` tells two equal shifts apart.
  moved: Shift & { id: number }
}

const NO_SHIFT = { x: 0, y: 0, id: 0 }

const HISTORY = 100

export const useDraft = () => {
  const [draft, setDraft] = useState<Draft>({
    json: null,
    past: [],
    saved: '',
    moved: NO_SHIFT,
  })

  const load = useCallback(
    (json: BuildingJson) =>
      setDraft({
        json: framed(json).json,
        past: [],
        saved: JSON.stringify(json),
        moved: NO_SHIFT,
      }),
    [],
  )

  const change = useCallback(
    (next: BuildingJson) =>
      setDraft((current) => {
        if (!current.json || next === current.json) return current
        const { json, shift } = framed(keptFloor(current.json, allPolygons(next)))
        return {
          ...current,
          json,
          past: [...current.past.slice(-HISTORY), { json: current.json, shift }],
          moved: { ...shift, id: current.moved.id + 1 },
        }
      }),
    [],
  )

  const undo = useCallback(
    () =>
      setDraft((current) => {
        const previous = current.past.at(-1)
        if (!previous) return current
        return {
          ...current,
          json: previous.json,
          past: current.past.slice(0, -1),
          moved: {
            x: -previous.shift.x,
            y: -previous.shift.y,
            id: current.moved.id + 1,
          },
        }
      }),
    [],
  )

  const markSaved = useCallback(
    () =>
      setDraft((current) => ({
        ...current,
        saved: JSON.stringify(current.json),
      })),
    [],
  )

  return {
    json: draft.json,
    dirty: !!draft.json && JSON.stringify(draft.json) !== draft.saved,
    moved: draft.moved,
    canUndo: draft.past.length > 0,
    load,
    change,
    undo,
    markSaved,
  }
}
