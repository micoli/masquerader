import { type KeyboardEvent, useState } from 'react'
import { useI18n } from '../../i18n/language'
import { GRID, randomPuzzle, reaches, trace } from './laser'
import { TaskLayout } from './TaskLayout'
import './LaserGame.css'

const CELL = 60
const HALF = CELL / 2
const SIZE = GRID * CELL
const REACH = HALF - 8
const center = (index: number) => index * CELL + HALF

export const LaserGame = ({ validated, onDone }: { validated: boolean; onDone: () => void }) => {
  const { t } = useI18n()
  const [{ puzzle, start }] = useState(randomPuzzle)
  // Every click turns a mirror a quarter turn: "/" on even counts, "\" on odd ones.
  const [turns, setTurns] = useState<number[]>(() => start.map((slash) => (slash ? 0 : 1)))
  const slashes = turns.map((count) => count % 2 === 0)
  const beam = trace(puzzle, slashes)
    .map(({ x, y }) => `${center(x)},${center(y)}`)
    .join(' ')

  const turn = (index: number) => {
    if (validated) return
    const next = turns.map((count, i) => (i === index ? count + 1 : count))
    setTurns(next)
    if (
      reaches(
        puzzle,
        next.map((count) => count % 2 === 0),
      )
    )
      onDone()
  }

  const onKey = (event: KeyboardEvent, index: number) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    turn(index)
  }

  return (
    <TaskLayout hint={t.laserHint} status={validated && <span className="recorded">✓ {t.laserDone}</span>}>
      <div className={validated ? 'laser manor-panel locked' : 'laser manor-panel'}>
        <svg viewBox={`-70 -50 ${SIZE + 110} ${SIZE + 100}`} role="group" aria-label={t.laserBoard}>
          <rect className="board" x={0} y={0} width={SIZE} height={SIZE} rx={4} />
          <path
            className="cells"
            d={Array.from({ length: GRID - 1 }, (_, i) => `M${(i + 1) * CELL} 0V${SIZE}M0 ${(i + 1) * CELL}H${SIZE}`).join('')}
          />
          <rect className="emitter" x={-52} y={center(puzzle.row) - 10} width={22} height={20} rx={3} />
          <g key={beam}>
            <polyline className="beam" pathLength={1} points={beam} />
            <polyline className="flow" points={beam} />
          </g>
          <circle className="receiver" cx={center(puzzle.receiver.x)} cy={center(puzzle.receiver.y)} r={11} />
          {puzzle.mirrors.map((mirror, index) => (
            <g
              key={index}
              className="mirror"
              role="button"
              tabIndex={0}
              aria-label={`${t.laserMirror} ${index + 1}`}
              style={{ transform: `translate(${center(mirror.x)}px, ${center(mirror.y)}px) rotate(${turns[index]! * 90}deg)` }}
              onClick={() => turn(index)}
              onKeyDown={(event) => onKey(event, index)}
            >
              <rect className="hit" x={-HALF + 2} y={-HALF + 2} width={CELL - 4} height={CELL - 4} />
              <line x1={-REACH} y1={REACH} x2={REACH} y2={-REACH} />
            </g>
          ))}
        </svg>
      </div>
    </TaskLayout>
  )
}
