import { useState } from 'react'
import { useI18n } from '../../i18n/language'
import type { Snapshot } from '../../shared/core/types'
import { NoteLine } from './NoteLine'

export const Notebook = ({ snapshot }: { snapshot: Snapshot }) => {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const { notebook, roster, phase } = snapshot

  if (!notebook.length || phase === 'ended') return null

  return (
    <aside className="notebook">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        📓 {t.notebook} ({notebook.length})
      </button>
      {open && (
        <ol>
          {notebook.map((note, index) => (
            <NoteLine key={index} note={note} roster={roster} />
          ))}
        </ol>
      )}
    </aside>
  )
}
