import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useI18n } from '../../i18n/language'
import { GRID, MAX_COMMANDS, randomPuzzle, run, type Command } from './robot'
import { RobotCommand } from './RobotCommand'
import { TaskLayout } from './TaskLayout'
import './RobotGame.css'

const COMMANDS: Command[] = ['left', 'forward', 'right']
const STEP_MS = 450
const RESET_MS = 700

interface View {
  x: number
  y: number
  angle: number
}

type Outcome = 'crashed' | 'missed' | null

export const RobotGame = ({ validated, onDone }: { validated: boolean; onDone: () => void }) => {
  const { t } = useI18n()
  const [puzzle] = useState(randomPuzzle)
  const [program, setProgram] = useState<Command[]>([])
  const [view, setView] = useState<View>({ ...puzzle.start, angle: puzzle.start.dir * 90 })
  const [active, setActive] = useState<number | null>(null)
  const [running, setRunning] = useState(false)
  const [outcome, setOutcome] = useState<Outcome>(null)
  const timers = useRef<number[]>([])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const later = (callback: () => void, ms: number) => {
    timers.current.push(window.setTimeout(callback, ms))
  }

  const add = (command: Command) => {
    if (running || validated || program.length >= MAX_COMMANDS) return
    setOutcome(null)
    setProgram([...program, command])
  }

  const remove = () => {
    if (running || validated) return
    setOutcome(null)
    setProgram(program.slice(0, -1))
  }

  const execute = () => {
    if (running || validated || program.length === 0) return
    const { poses, crashed, reached } = run(puzzle, program)
    setOutcome(null)
    setRunning(true)
    const steps = crashed ? poses.length + 1 : program.length
    let angle = view.angle
    program.slice(0, steps).forEach((command, index) => {
      later(() => {
        setActive(index)
        const pose = poses[index]
        if (!pose) return
        if (command === 'left') angle -= 90
        if (command === 'right') angle += 90
        setView({ x: pose.x, y: pose.y, angle })
      }, index * STEP_MS)
    })
    later(() => {
      setActive(null)
      if (reached) return onDone()
      setOutcome(crashed ? 'crashed' : 'missed')
      later(() => {
        setView({ ...puzzle.start, angle: puzzle.start.dir * 90 })
        setRunning(false)
      }, RESET_MS)
    }, steps * STEP_MS)
  }

  const labels: Record<Command, string> = { forward: t.robotForward, left: t.robotLeft, right: t.robotRight }
  const status = validated ? (
    <span className="recorded">✓ {t.robotDone}</span>
  ) : (
    outcome && <span className="robot-miss">{outcome === 'crashed' ? t.robotCrashed : t.robotMissed}</span>
  )
  const cells = Array.from({ length: GRID * GRID }, (_, index) => ({ x: index % GRID, y: Math.floor(index / GRID) }))

  return (
    <TaskLayout hint={t.robotHint} status={status}>
      <div className={validated ? 'robot-game manor-panel won' : 'robot-game manor-panel'}>
        <div className="floor" role="img" aria-label={t.robotBoard}>
          {cells.map(({ x, y }) => {
            const wall = puzzle.walls.some((other) => other.x === x && other.y === y)
            const goal = puzzle.goal.x === x && puzzle.goal.y === y
            const start = puzzle.start.x === x && puzzle.start.y === y
            return <span key={`${x}-${y}`} className={wall ? 'tile wall' : goal ? 'tile goal' : start ? 'tile start' : 'tile'} />
          })}
          <div className="robot" style={{ '--x': view.x, '--y': view.y, '--angle': view.angle } as CSSProperties}>
            <span className="body" />
          </div>
        </div>
        <ol className="program" aria-label={t.robotProgram}>
          {Array.from({ length: MAX_COMMANDS }, (_, index) => (
            <li key={index} className={active === index ? 'slot active' : 'slot'}>
              {program[index] && <RobotCommand command={program[index]} />}
            </li>
          ))}
        </ol>
        <div className="commands">
          {COMMANDS.map((command) => (
            <button key={command} aria-label={labels[command]} disabled={running || validated} onClick={() => add(command)}>
              <RobotCommand command={command} />
            </button>
          ))}
          <button className="undo" aria-label={t.robotUndo} disabled={running || validated} onClick={remove}>
            ⌫
          </button>
          <button className="go" disabled={running || validated || program.length === 0} onClick={execute}>
            ▶ {t.robotRun}
          </button>
        </div>
      </div>
    </TaskLayout>
  )
}
