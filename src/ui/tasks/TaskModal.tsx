import { useRef, useState } from 'react'
import { useI18n } from '../../i18n/language'
import type { Universe } from '../../shared/building/buildingSchema'
import type { TaskView } from '../../shared/core/types'
import { loadTaskHelpSeen, saveTaskHelpSeen } from '../common/storage'
import { useIsTouch } from '../common/useIsTouch'
import { BooksGame } from './BooksGame'
import { CandelabraGame } from './CandelabraGame'
import { ChampagneGame } from './ChampagneGame'
import { CodexGame } from './CodexGame'
import { CupsGame } from './CupsGame'
import { DeliveryGame } from './DeliveryGame'
import { KeypadGame } from './KeypadGame'
import { LaserGame } from './LaserGame'
import { LeversGame } from './LeversGame'
import { MasksGame } from './MasksGame'
import { MiceGame } from './MiceGame'
import { MorseGame } from './MorseGame'
import { OscilloscopeGame } from './OscilloscopeGame'
import { PianoGame } from './PianoGame'
import { RingsGame } from './RingsGame'
import { RobotGame } from './RobotGame'
import { SwipeGame } from './SwipeGame'
import { TargetsGame } from './TargetsGame'
import { TransferGame } from './TransferGame'
import { taskHint } from './taskHint'
import { taskLabel } from './taskLabel'
import { VialsGame } from './VialsGame'
import { WiresGame } from './WiresGame'

const GAMES = {
  wires: WiresGame,
  swipe: SwipeGame,
  keypad: KeypadGame,
  targets: TargetsGame,
  transfer: TransferGame,
  mice: MiceGame,
  cups: CupsGame,
  piano: PianoGame,
  champagne: ChampagneGame,
  masks: MasksGame,
  candelabra: CandelabraGame,
  oscilloscope: OscilloscopeGame,
  books: BooksGame,
  laser: LaserGame,
  rings: RingsGame,
  morse: MorseGame,
  vials: VialsGame,
  codex: CodexGame,
  robot: RobotGame,
  levers: LeversGame,
}

const VALIDATED_MS = 1000

interface Props {
  task: Pick<TaskView, 'kind' | 'step'>
  practice?: boolean
  universe?: Universe
  onDone: () => void
  onClose: () => void
}

export const TaskModal = ({ task, practice, universe, onDone, onClose }: Props) => {
  const { t } = useI18n()
  const [round, setRound] = useState(0)
  const [succeeded, setSucceeded] = useState(false)
  const [validated, setValidated] = useState(false)
  const touch = useIsTouch()
  const hint = taskHint(t, task.kind)
  const [helping, setHelping] = useState(() => touch && Boolean(hint) && !loadTaskHelpSeen(task.kind))
  // A game that plays on its own must not start behind the help.
  const [started, setStarted] = useState(!helping)
  // The parent passes a new callback on every snapshot.
  const finish = useRef(practice ? () => setSucceeded(true) : onDone)
  finish.current = practice ? () => setSucceeded(true) : onDone

  // The solved game stays on screen for a moment before it closes.
  const done = () => {
    if (validated) return
    setValidated(true)
    setTimeout(() => finish.current(), VALIDATED_MS)
  }

  const retry = () => {
    setValidated(false)
    setSucceeded(false)
    setRound(round + 1)
  }

  const understood = () => {
    saveTaskHelpSeen(task.kind)
    setHelping(false)
    setStarted(true)
  }

  const game = () => {
    if (succeeded) {
      return (
        <>
          <p className="manor-hint">{t.practiceDone}</p>
          <button className="brass-button" onClick={retry}>
            {t.retry}
          </button>
        </>
      )
    }
    if (task.kind === 'delivery') return <DeliveryGame key={round} step={task.step} validated={validated} onDone={done} />
    const Game = GAMES[task.kind]
    return <Game key={round} validated={validated} onDone={done} />
  }

  return (
    <div
      className={validated ? 'task-modal celebrating' : 'task-modal'}
      data-universe={universe}
      role="dialog"
      aria-label={taskLabel(t, task.kind, task.step)}
    >
      <header>
        {touch && hint && !helping && (
          <button className="task-help" aria-label={t.help} onClick={() => setHelping(true)}>
            ?
          </button>
        )}
        <button aria-label={t.close} onClick={onClose}>
          ✕
        </button>
        <h3>{taskLabel(t, task.kind, task.step)}</h3>
      </header>
      {practice && <small>{t.practice}</small>}
      <div className={validated ? 'validated' : undefined}>
        {helping && (
          <>
            <p className="manor-hint">{hint}</p>
            <button className="brass-button" onClick={understood}>
              {t.roleGotIt}
            </button>
          </>
        )}
        {!touch && hint && !succeeded && <p className="manor-hint">{hint}</p>}
        {started && <div hidden={helping}>{game()}</div>}
      </div>
    </div>
  )
}
