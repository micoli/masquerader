import { useRef, useState } from 'react'
import { useI18n } from '../../i18n/language'
import type { TaskKind, TaskView } from '../../shared/types'
import { Confetti } from './Confetti'
import { DeliveryGame } from './DeliveryGame'
import { KeypadGame } from './KeypadGame'
import { SwipeGame } from './SwipeGame'
import { TargetsGame } from './TargetsGame'
import { TransferGame } from './TransferGame'
import { WiresGame } from './WiresGame'

const GAMES = {
  swipe: SwipeGame,
  targets: TargetsGame,
}

// These games play their own celebration; the others fall back to confetti.
const OWN_CELEBRATION: TaskKind[] = ['wires', 'transfer', 'keypad']

const VALIDATED_MS = 1000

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
  const [validated, setValidated] = useState(false)
  // The parent passes a new callback on every snapshot.
  const finish = useRef(practice ? () => setSucceeded(true) : onDone)
  finish.current = practice ? () => setSucceeded(true) : onDone

  // The solved game stays on screen for a moment before it closes.
  const done = () => {
    if (validated) return
    setValidated(true)
    setTimeout(() => finish.current(), VALIDATED_MS)
  }

  const confetti = validated && !OWN_CELEBRATION.includes(task.kind)

  const retry = () => {
    setValidated(false)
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
    if (task.kind === 'wires') return <WiresGame key={round} validated={validated} onDone={done} />
    if (task.kind === 'keypad') return <KeypadGame key={round} validated={validated} onDone={done} />
    if (task.kind === 'transfer') return <TransferGame key={round} validated={validated} onDone={done} />
    const Game = GAMES[task.kind]
    return <Game key={round} onDone={done} />
  }

  return (
    <div className={validated ? 'task-modal celebrating' : 'task-modal'} role="dialog" aria-label={t.taskNames[task.kind]}>
      <header>
        <h3>{t.taskNames[task.kind]}</h3>
        <button aria-label={t.close} onClick={onClose}>
          ✕
        </button>
      </header>
      {practice && <small>{t.practice}</small>}
      <div className={confetti ? 'validated dimmed' : validated ? 'validated' : undefined}>{game()}</div>
      {confetti && <Confetti />}
    </div>
  )
}
