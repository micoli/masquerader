import { useState, type KeyboardEvent } from 'react'
import { useI18n } from '../../i18n/language'
import { matches, randomPuzzle, rotate, SLOTS } from './rings'
import { TaskLayout } from './TaskLayout'
import './RingsGame.css'

const RADII = [38, 70, 102]
const TONES = ['#f87171', '#fbbf24', '#60a5fa']
const BAND = 26
const EXTENT = RADII.at(-1)! + BAND / 2 + 6

const slotPosition = (radius: number, slot: number) => {
  const angle = (slot / SLOTS) * 2 * Math.PI
  return { x: EXTENT + radius * Math.sin(angle), y: EXTENT - radius * Math.cos(angle) }
}

export const RingsGame = ({ validated, onDone }: { validated: boolean; onDone: () => void }) => {
  const { t } = useI18n()
  const [{ rings, target, start }] = useState(randomPuzzle)
  // Every click turns a ring one slot clockwise; the count only grows so the ring never spins back.
  const [turns, setTurns] = useState<number[]>(start)

  const turn = (index: number) => {
    if (validated) return
    const next = turns.map((count, i) => (i === index ? count + 1 : count))
    setTurns(next)
    if (matches(rings, next, target)) onDone()
  }

  const onKey = (event: KeyboardEvent, index: number) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    turn(index)
  }

  return (
    <TaskLayout hint={t.ringsHint} status={validated && <span className="recorded">✓ {t.ringsDone}</span>}>
      <div className={validated ? 'rings manor-panel locked' : 'rings manor-panel'}>
        <svg viewBox={`0 0 ${EXTENT * 2} ${EXTENT * 2}`} role="group" aria-label={t.ringsBoard}>
          {rings.map((ring, index) => (
            <circle key={index} className="track" cx={EXTENT} cy={EXTENT} r={RADII[index]} style={{ strokeWidth: BAND }} />
          ))}
          {rings.map((ring, index) =>
            rotate(ring, target[index]!).map((marked, slot) => {
              if (!marked) return null
              const { x, y } = slotPosition(RADII[index]!, slot)
              return <circle key={`${index}-${slot}`} className="goal" cx={x} cy={y} r={10} style={{ stroke: TONES[index] }} />
            }),
          )}
          {rings.map((ring, index) => (
            <g
              key={index}
              className="band"
              role="button"
              tabIndex={0}
              aria-label={`${t.ringsRing} ${index + 1}`}
              style={{ transform: `rotate(${turns[index]! * (360 / SLOTS)}deg)` }}
              onClick={() => turn(index)}
              onKeyDown={(event) => onKey(event, index)}
            >
              <circle className="bounds" cx={EXTENT} cy={EXTENT} r={RADII[index]! + BAND / 2} />
              <circle className="hit" cx={EXTENT} cy={EXTENT} r={RADII[index]} style={{ strokeWidth: BAND }} />
              {ring.map((marked, slot) => {
                if (!marked) return null
                const { x, y } = slotPosition(RADII[index]!, slot)
                return <circle key={slot} className="gem" cx={x} cy={y} r={7} style={{ fill: TONES[index] }} />
              })}
            </g>
          ))}
        </svg>
      </div>
    </TaskLayout>
  )
}
