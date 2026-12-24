import type { OpenTask, RealAction } from '../../shared/realLife/types'
import { TaskModal } from '../tasks/TaskModal'

interface Props {
  open: OpenTask
  onAct: (action: RealAction) => void
}

export const StationWindow = ({ open, onAct }: Props) => (
  <div className="real-window">
    <TaskModal
      key={`${open.id}-${open.step}`}
      task={open}
      practice={open.practice}
      onDone={() => onAct({ kind: 'completeTask', id: open.id })}
      onClose={() => onAct({ kind: 'closeTask' })}
    />
  </div>
)
