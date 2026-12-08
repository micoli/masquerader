import { useI18n } from '../../i18n/language'
import type { TaskView } from '../../shared/types'
import { DeliveryGame } from './DeliveryGame'
import { KeypadGame } from './KeypadGame'
import { SwipeGame } from './SwipeGame'
import { TargetsGame } from './TargetsGame'
import { TransferGame } from './TransferGame'
import { WiresGame } from './WiresGame'

const GAMES = {
  wires: WiresGame,
  swipe: SwipeGame,
  keypad: KeypadGame,
  targets: TargetsGame,
  transfer: TransferGame,
}

interface Props {
  task: TaskView
  onDone: () => void
  onClose: () => void
}

export const TaskModal = ({ task, onDone, onClose }: Props) => {
  const { t } = useI18n()

  const game = () => {
    if (task.kind === 'delivery') return <DeliveryGame step={task.step} onDone={onDone} />
    const Game = GAMES[task.kind]
    return <Game onDone={onDone} />
  }

  return (
    <div className="task-modal" role="dialog" aria-label={t.taskNames[task.kind]}>
      <header>
        <h3>{t.taskNames[task.kind]}</h3>
        <button aria-label={t.close} onClick={onClose}>
          ✕
        </button>
      </header>
      {game()}
    </div>
  )
}
