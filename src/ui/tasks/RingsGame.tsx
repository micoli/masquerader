import { type CSSProperties, useState } from 'react'
import { useI18n } from '../../i18n/language'
import { type Astro, AstroIcon } from './AstroIcon'
import { buttonOrder, matches, randomPuzzle, rotate, SLOTS } from './rings'
import { TaskLayout } from './TaskLayout'
import './RingsGame.css'

const RADII = [38, 70, 102]
// From the inner ring to the outer one.
const ASTROS: { astro: Astro; tone: string }[] = [
  { astro: 'sun', tone: '#fbbf24' },
  { astro: 'moon', tone: '#e2e8f0' },
  { astro: 'saturn', tone: '#fb7185' },
]
const BAND = 26
const ICON = 18
const EXTENT = RADII.at(-1)! + BAND / 2 + 6

const slotAngle = (slot: number) => (slot / SLOTS) * 360

const slotPosition = (radius: number, slot: number) => {
  const angle = (slot / SLOTS) * 2 * Math.PI
  return { x: EXTENT + radius * Math.sin(angle), y: EXTENT - radius * Math.cos(angle) }
}

export const RingsGame = ({ validated, onDone }: { validated: boolean; onDone: () => void }) => {
  const { t } = useI18n()
  const [{ rings, target, start }] = useState(randomPuzzle)
  // Every press of an astro turns its ring one slot clockwise; the count only grows so the ring never spins back.
  const [turns, setTurns] = useState<number[]>(start)
  const [order] = useState(buttonOrder)

  const labels: Record<Astro, string> = { sun: t.ringsSun, moon: t.ringsMoon, saturn: t.ringsSaturn }

  const turn = (index: number) => {
    if (validated) return
    const next = turns.map((count, i) => (i === index ? count + 1 : count))
    setTurns(next)
    if (matches(rings, next, target)) onDone()
  }

  return (
    <TaskLayout hint={t.ringsHint} status={validated && <span className="recorded">✓ {t.ringsDone}</span>}>
      <div className={validated ? 'rings manor-panel locked' : 'rings manor-panel'}>
        <svg viewBox={`0 0 ${EXTENT * 2} ${EXTENT * 2}`} role="group" aria-label={t.ringsBoard}>
          {rings.map((_ring, index) => (
            <circle key={index} className="track" cx={EXTENT} cy={EXTENT} r={RADII[index]} style={{ strokeWidth: BAND }} />
          ))}
          {rings.map((ring, index) =>
            rotate(ring, target[index]!).map((marked, slot) => {
              if (!marked) return null
              const { x, y } = slotPosition(RADII[index]!, slot)
              return (
                <g
                  key={`${index}-${slot}`}
                  className="goal"
                  transform={`translate(${x} ${y}) rotate(${slotAngle(slot)})`}
                  style={{ color: ASTROS[index]!.tone }}
                >
                  <circle r={11} />
                  <AstroIcon astro={ASTROS[index]!.astro} x={-ICON / 2} y={-ICON / 2} size={ICON} />
                </g>
              )
            }),
          )}
          {rings.map((ring, index) => (
            <g key={index} className="band" style={{ transform: `rotate(${turns[index]! * (360 / SLOTS)}deg)` }}>
              <circle className="bounds" cx={EXTENT} cy={EXTENT} r={RADII[index]! + BAND / 2} />
              {ring.map((marked, slot) => {
                if (!marked) return null
                const { x, y } = slotPosition(RADII[index]!, slot)
                // The top of each icon points away from the centre, and turns with its ring.
                return (
                  <g
                    key={slot}
                    className="gem"
                    transform={`translate(${x} ${y}) rotate(${slotAngle(slot)})`}
                    style={{ color: ASTROS[index]!.tone }}
                  >
                    <AstroIcon astro={ASTROS[index]!.astro} x={-ICON / 2} y={-ICON / 2} size={ICON} />
                  </g>
                )
              })}
            </g>
          ))}
        </svg>
        <div className="astros">
          {order.map((index) => {
            const { astro, tone } = ASTROS[index]!
            return (
              <button key={astro} style={{ '--tone': tone } as CSSProperties} aria-label={labels[astro]} onClick={() => turn(index)}>
                <AstroIcon astro={astro} />
              </button>
            )
          })}
        </div>
      </div>
    </TaskLayout>
  )
}
