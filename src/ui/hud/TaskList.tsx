import { useState } from 'react'
import { useI18n } from '../../i18n/language'
import type { Action, Snapshot, TaskView } from '../../shared/core/types'
import { TaskIcon } from '../tasks/TaskIcon'
import { taskLabel } from '../tasks/taskLabel'
import { SabotageButtons } from './SabotageButtons'

const stateOf = ({ station, step }: TaskView) => {
  if (!station) return 'done'
  return step > 0 ? 'started' : 'todo'
}

// Matches the short screens of phone.css, where the open list would cover the view.
const SHORT_SCREEN = '(max-height: 480px)'

interface Props {
  snapshot: Snapshot
  onAct: (action: Action) => void
}

export const TaskList = ({ snapshot, onAct }: Props) => {
  const { t } = useI18n()
  const { tasks, role, progress, phase } = snapshot
  const [open, setOpen] = useState(() => !matchMedia(SHORT_SCREEN).matches)

  const sabotage = <SabotageButtons snapshot={snapshot} onAct={onAct} />

  if (phase === 'lobby' && role === 'impostor') return <aside className="task-list practice">{sabotage}</aside>

  if (phase !== 'playing' || !role) return null

  if (snapshot.sabotage?.kind === 'communications') {
    return (
      <aside className="task-list jammed">
        {t.tasksJammed}
        {sabotage}
      </aside>
    )
  }

  const describe = ({ kind, step, steps, station }: TaskView) =>
    [station && `${t.rooms[station.room] ?? station.room} : `, taskLabel(t, kind, step), steps > 1 && ` (${step}/${steps})`]
      .filter(Boolean)
      .join('')

  return (
    // The button gives keyboard users the toggle; its click bubbles up to the aside.
    <aside className="task-list" onClick={() => setOpen(!open)}>
      <button type="button" className="task-pips" aria-expanded={open} aria-label={role === 'impostor' ? t.fakeTasks : t.tasks}>
        {tasks.map((task) => (
          <span key={task.id} className={`task-pip ${stateOf(task)}`} title={describe(task)}>
            <TaskIcon kind={task.kind} />
          </span>
        ))}
      </button>
      <progress className="crew-progress" value={progress} max={1} aria-label={t.progress} />
      {open && (
        <ul>
          {tasks.map((task) => (
            <li key={task.id} className={stateOf(task)}>
              {task.station ? describe(task) : `✓ ${describe(task)}`}
            </li>
          ))}
        </ul>
      )}
      {sabotage}
    </aside>
  )
}
