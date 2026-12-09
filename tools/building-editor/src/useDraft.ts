import { useCallback, useState } from 'react'
import type { BuildingJson } from '../../../src/shared/building/buildingSchema'

interface Draft {
  json: BuildingJson | null
  past: BuildingJson[]
  saved: string
}

const HISTORY = 100

export const useDraft = () => {
  const [draft, setDraft] = useState<Draft>({ json: null, past: [], saved: '' })

  const load = useCallback((json: BuildingJson) => setDraft({ json, past: [], saved: JSON.stringify(json) }), [])

  const change = useCallback(
    (next: BuildingJson) =>
      setDraft((current) => {
        if (!current.json || next === current.json) return current
        return { ...current, json: next, past: [...current.past.slice(-HISTORY), current.json] }
      }),
    [],
  )

  const undo = useCallback(
    () =>
      setDraft((current) => {
        const previous = current.past.at(-1)
        if (!previous) return current
        return { ...current, json: previous, past: current.past.slice(0, -1) }
      }),
    [],
  )

  const markSaved = useCallback(
    () => setDraft((current) => ({ ...current, saved: JSON.stringify(current.json) })),
    [],
  )

  return {
    json: draft.json,
    dirty: !!draft.json && JSON.stringify(draft.json) !== draft.saved,
    canUndo: draft.past.length > 0,
    load,
    change,
    undo,
    markSaved,
  }
}
