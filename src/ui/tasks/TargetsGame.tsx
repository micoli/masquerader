import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useI18n } from '../../i18n/language'
import { TaskLayout } from './TaskLayout'
import './TargetsGame.css'

const COUNT = 6
const DUST = 28
const SPEED = 7
const TURN_RATE = 2.2
const MIN = 5
const MAX = 85
const HUE_STEP = 360 / COUNT
const BURST = 8

const randomPercent = () => MIN + Math.random() * (MAX - MIN)
const spread = (range: number) => (Math.random() - 0.5) * range

const dust = (): CSSProperties =>
  ({
    left: `${Math.random() * 100}%`,
    '--drift': `${spread(40)}px`,
    animationDelay: `${Math.random() * 0.5}s`,
  }) as CSSProperties

interface Flight {
  x: number
  y: number
  angle: number
  turn: number
}

const lift = (index: number) => ({
  '--dx': `${spread(220)}px`,
  '--dy': `${-110 - Math.random() * 60}px`,
  animationDelay: `${index * 60}ms`,
})

export const TargetsGame = ({ validated, onDone }: { validated: boolean; onDone: () => void }) => {
  const { t } = useI18n()
  const [butterflies, setButterflies] = useState(() =>
    Array.from({ length: COUNT }, (_, id) => ({ id, caught: false, release: lift(id) })),
  )
  const [sparkles] = useState(() => Array.from({ length: DUST }, dust))
  const flights = useRef<Flight[]>(
    Array.from({ length: COUNT }, () => ({
      x: randomPercent(),
      y: randomPercent(),
      angle: Math.random() * Math.PI * 2,
      turn: spread(TURN_RATE),
    })),
  )
  const nodes = useRef(new Map<number, HTMLElement>())

  // Each butterfly drifts slowly, changing course a little at a time and bouncing off the edges.
  useEffect(() => {
    if (validated) return
    let last = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      // A caught butterfly stays where it was caught, so the release starts from there.
      flights.current.forEach((flight, id) => {
        const node = nodes.current.get(id)
        if (!node) return
        flight.turn = Math.max(-TURN_RATE, Math.min(TURN_RATE, flight.turn + spread(8) * dt))
        flight.angle += flight.turn * dt
        flight.x += Math.cos(flight.angle) * SPEED * dt
        flight.y += Math.sin(flight.angle) * SPEED * dt
        if (flight.x < MIN || flight.x > MAX) flight.angle = Math.PI - flight.angle
        if (flight.y < MIN || flight.y > MAX) flight.angle = -flight.angle
        flight.x = Math.max(MIN, Math.min(MAX, flight.x))
        flight.y = Math.max(MIN, Math.min(MAX, flight.y))
        node.style.left = `${flight.x}%`
        node.style.top = `${flight.y}%`
      })
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [validated])

  const hit = (id: number) => {
    const next = butterflies.map((item) => (item.id === id ? { ...item, caught: true } : item))
    setButterflies(next)
    if (next.every((item) => item.caught)) onDone()
  }

  const place = (id: number): CSSProperties =>
    ({ left: `${flights.current[id].x}%`, top: `${flights.current[id].y}%`, '--hue': `${id * HUE_STEP}deg` }) as CSSProperties

  return (
    <TaskLayout hint={t.targetsHint}>
      <div className="targets manor-panel">
        {butterflies.map(({ id, caught, release }) =>
          validated ? (
            <span key={id} className="butterfly release" style={{ ...place(id), ...release } as CSSProperties}>
              🦋
            </span>
          ) : caught ? (
            <span key={id} className="catch" style={place(id)} aria-hidden="true">
              <span className="caught-flap">🦋</span>
              {Array.from({ length: BURST }, (_, index) => (
                <i key={index} style={{ '--angle': `${(index * 360) / BURST}deg` } as CSSProperties} />
              ))}
            </span>
          ) : (
            <button
              key={id}
              ref={(node) => {
                if (node) nodes.current.set(id, node)
                else nodes.current.delete(id)
              }}
              style={place(id)}
              onPointerDown={() => hit(id)}
            >
              <span className="flap">🦋</span>
            </button>
          ),
        )}
        {validated && (
          <div className="dust" aria-hidden="true">
            {sparkles.map((style, index) => (
              <i key={index} style={style} />
            ))}
          </div>
        )}
      </div>
    </TaskLayout>
  )
}
