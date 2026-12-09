import { useState } from 'react'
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
  practice?: boolean
  onDone: () => void
  onClose: () => void
}

export const TaskModal = ({ task, practice, onDone, onClose }: Props) => {
  const { t } = useI18n()
  const [round, setRound] = useState(0)
  const [succeeded, setSucceeded] = useState(false)
  const done = practice ? () => setSucceeded(true) : onDone

  const retry = () => {
    setSucceeded(false)
    setRound(round + 1)
  }

  const game = () => {
    if (succeeded) {
      return (
        <>
          <p>{t.practiceDone}</p>
          <button onClick={retry}>{t.retry}</button>
        </>
      )
    }
    if (task.kind === 'delivery') return <DeliveryGame key={round} step={task.step} onDone={done} />
    const Game = GAMES[task.kind]
    return <Game key={round} onDone={done} />
  }

  return (
    <div className="task-modal" role="dialog" aria-label={t.taskNames[task.kind]}>
      <header>
        <h3>{t.taskNames[task.kind]}</h3>
        <button aria-label={t.close} onClick={onClose}>
          ✕
        </button>
      </header>
      {practice && <small>{t.practice}</small>}
      {game()}
    </div>
  )
}
