import { useState, type MouseEvent } from 'react'
import { useI18n } from '../../i18n/language'
import type { Snapshot } from '../../shared/core/types'
import { taskLabel } from '../tasks/taskLabel'

const SMALL_SCREEN = 600

export const TaskList = ({ snapshot }: { snapshot: Snapshot }) => {
  const { t } = useI18n()
  const { tasks, role, progress, phase } = snapshot
  // Folded by default on small screens, where it would hide the manor.
  const [open, setOpen] = useState(() => window.innerWidth > SMALL_SCREEN)

  const toggle = (event: MouseEvent) => {
    event.preventDefault()
    setOpen(!open)
  }

  if (phase !== 'playing' || !role) return null

  return (
    <aside className="task-list">
      <label>
        {t.progress}
        <progress value={progress} max={1} />
      </label>
      <details open={open}>
        <summary onClick={toggle}>{role === 'impostor' ? t.fakeTasks : t.tasks}</summary>
        <ul>
        {tasks.map(({ id, kind, step, steps, station }) => (
          <li key={id} className={station ? undefined : 'done'}>
            {station ? `${t.rooms[station.room] ?? station.room} : ` : '✓ '}
            {taskLabel(t, kind, step)}
            {steps > 1 && ` (${step}/${steps})`}
          </li>
        ))}
        </ul>
      </details>
    </aside>
  )
}
