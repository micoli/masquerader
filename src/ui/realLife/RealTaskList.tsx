import { useI18n } from '../../i18n/language'
import type { RealTaskView } from '../../shared/realLife/types'
import { TaskIcon } from '../tasks/TaskIcon'
import { taskLabel } from '../tasks/taskLabel'
import { stationName } from './stationLabel'

interface Props {
  tasks: RealTaskView[]
  progress: number
}

// The same for every team: an impostor reads their cover there.
export const RealTaskList = ({ tasks, progress }: Props) => {
  const { t } = useI18n()

  return (
    <section className="real-section">
      <h3>{t.tasks}</h3>
      <ul className="real-tasks">
        {tasks.map(({ id, kind, step, steps, station, room }) => (
          <li key={id} className={station ? undefined : 'done'}>
            <TaskIcon kind={kind} />
            <span>
              {taskLabel(t, kind, Math.min(step, steps - 1))}
              {steps > 1 && ` (${step}/${steps})`}
              {station && room && <small>{t.real.where(room, stationName(t, station))}</small>}
            </span>
            {!station && <b aria-hidden="true">✓</b>}
          </li>
        ))}
      </ul>
      <label>
        {t.real.progress}
        <progress className="crew-progress" value={progress} max={1} />
      </label>
    </section>
  )
}
