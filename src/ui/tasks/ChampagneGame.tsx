import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useI18n } from '../../i18n/language'
import { ChampagneFlute } from './ChampagneFlute'
import { TaskLayout } from './TaskLayout'
import './ChampagneGame.css'

const FLUTES = 3
const POUR_PER_SECOND = 0.3
const TOLERANCE = 0.07
const MIN_TARGET = 0.5
const MAX_TARGET = 0.82
const RETRY_MS = 1200
const SPARKS = 8

type Miss = 'short' | 'spilled'

const randomTarget = () => MIN_TARGET + Math.random() * (MAX_TARGET - MIN_TARGET)

export const ChampagneGame = ({ validated, onDone }: { validated: boolean; onDone: () => void }) => {
  const { t } = useI18n()
  const [targets, setTargets] = useState(() => Array.from({ length: FLUTES }, randomTarget))
  const [levels, setLevels] = useState(() => Array.from({ length: FLUTES }, () => 0))
  const [current, setCurrent] = useState(0)
  const [pouring, setPouring] = useState(false)
  const [miss, setMiss] = useState<Miss | null>(null)
  const timers = useRef<number[]>([])
  const levelRef = useRef(0)
  const pouringRef = useRef(false)

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  // The champagne keeps flowing while the button is held; past the brim it spills.
  useEffect(() => {
    if (!pouring) return
    let last = performance.now()
    let frame = 0
    const tick = (now: number) => {
      levelRef.current = Math.min(1, levelRef.current + ((now - last) / 1000) * POUR_PER_SECOND)
      last = now
      const poured = levelRef.current
      setLevels((list) => list.map((level, index) => (index === current ? poured : level)))
      if (levelRef.current >= 1) return stop()
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [pouring])

  const reset = () => {
    levelRef.current = 0
    setMiss(null)
    setLevels((list) => list.map((level, index) => (index === current ? 0 : level)))
    setTargets((list) => list.map((target, index) => (index === current ? randomTarget() : target)))
  }

  const start = () => {
    if (pouringRef.current || miss || validated || current >= FLUTES) return
    pouringRef.current = true
    setPouring(true)
  }

  const stop = () => {
    if (!pouringRef.current) return
    pouringRef.current = false
    setPouring(false)
    const level = levelRef.current
    if (Math.abs(level - targets[current]) <= TOLERANCE) {
      levelRef.current = 0
      const next = current + 1
      setCurrent(next)
      if (next === FLUTES) onDone()
      return
    }
    setMiss(level >= 1 || level > targets[current] ? 'spilled' : 'short')
    timers.current.push(window.setTimeout(reset, RETRY_MS))
  }

  const missText = miss === 'spilled' ? t.champagneSpilled : t.champagneShort

  return (
    <TaskLayout
      hint={t.champagneHint}
      status={
        (validated && <span className="recorded">✓ {t.champagneDone}</span>) || (miss && <span className="swipe-failed">{missText}</span>)
      }
    >
      <div className={validated ? 'champagne manor-panel won' : 'champagne manor-panel'}>
        <div className="flutes">
          {levels.map((level, index) => (
            <ChampagneFlute
              key={index}
              level={level}
              target={targets[index]}
              tolerance={TOLERANCE}
              current={index === current}
              pouring={pouring}
              filled={index < current}
              spilled={index === current && miss === 'spilled'}
            />
          ))}
          {validated && (
            <span className="toast-sparks">
              {Array.from({ length: SPARKS }, (_, index) => (
                <i key={index} style={{ '--angle': `${(index * 360) / SPARKS}deg` } as CSSProperties} />
              ))}
            </span>
          )}
        </div>
        <button
          className="brass-button"
          onPointerDown={start}
          onPointerUp={stop}
          onPointerLeave={stop}
          onKeyDown={(e) => e.key === ' ' && !e.repeat && start()}
          onKeyUp={(e) => e.key === ' ' && stop()}
        >
          {t.champagnePour}
        </button>
      </div>
    </TaskLayout>
  )
}
