import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../../i18n/language'
import { TaskLayout } from './TaskLayout'
import './RadioGame.css'

const MAX = 100
const MARGIN = 20
const TOLERANCE = 5
const TICK_SECONDS = 0.05
const HOLD_SECONDS = 3
// Brushing past the band while turning the dial does not count as losing the signal.
const LOCKED_SECONDS = 0.4
const LOST_MS = 1000
const SILENT = { seconds: 0, held: 0, best: 0 }

const drawTarget = () => MARGIN + Math.floor(Math.random() * (MAX - 2 * MARGIN))

const farFrom = (target: number) => (target > MAX / 2 ? 0 : MAX)

// Two waves out of step, so that the next move cannot be guessed.
const drift = (seconds: number) => 9 * Math.sin(seconds * 1.1) + 4 * Math.sin(seconds * 1.9)

export const RadioGame = ({ validated, onDone }: { validated: boolean; onDone: () => void }) => {
  const { t } = useI18n()
  const [target] = useState(drawTarget)
  const [value, setValue] = useState(() => farFrom(target))
  const [{ seconds, held, best }, setSignal] = useState(SILENT)
  const [found, setFound] = useState(false)
  const band = target + drift(seconds)
  const tuned = Math.abs(value - band) <= TOLERANCE
  const valueRef = useRef(value)
  valueRef.current = value
  const done = useRef(onDone)
  done.current = onDone
  const complete = held >= HOLD_SECONDS
  const lost = held === 0 && best >= LOCKED_SECONDS

  useEffect(() => {
    if (tuned) setFound(true)
  }, [tuned])

  // The signal starts drifting once found; losing it drains the progress at half speed.
  useEffect(() => {
    if (!found || complete || lost) return
    const timer = setInterval(
      () =>
        setSignal((signal) => {
          const next = signal.seconds + TICK_SECONDS
          const inside = Math.abs(valueRef.current - target - drift(next)) <= TOLERANCE
          const held = Math.max(0, signal.held + (inside ? TICK_SECONDS : -TICK_SECONDS / 2))
          return { seconds: next, held, best: Math.max(signal.best, held) }
        }),
      TICK_SECONDS * 1000,
    )
    return () => clearInterval(timer)
  }, [found, complete, lost, target])

  useEffect(() => {
    if (!lost) return
    const timer = setTimeout(() => {
      setValue(farFrom(target))
      setFound(false)
      setSignal(SILENT)
    }, LOST_MS)
    return () => clearTimeout(timer)
  }, [lost, target])

  useEffect(() => {
    if (complete) done.current()
  }, [complete])

  const clarity = Math.max(0, 1 - Math.abs(value - band) / 25)

  const status = () => {
    if (validated) return t.radioTuned
    if (lost) return t.radioLost
    return found ? t.radioHold : null
  }

  const mood = () => {
    if (validated) return 'success'
    if (lost) return 'lost'
    return tuned ? 'tuned' : ''
  }

  return (
    <TaskLayout hint={t.radioHint} status={status()}>
      <div className={`radio manor-panel ${mood()}`}>
        <div className="radio-dial" aria-hidden="true">
          <span className="radio-mark" style={{ left: `${band}%`, width: `${2 * TOLERANCE}%` }} />
          <span className="radio-needle" style={{ left: `${value}%` }} />
        </div>
        <div className="radio-signal" aria-hidden="true" style={{ opacity: validated || lost ? 1 : 0.15 + 0.85 * clarity }}>
          {lost ? '⚡ 📻 ⚡' : validated ? '♪ 📻 ♫' : '((( 📻 )))'}
        </div>
        <input
          type="range"
          min={0}
          max={MAX}
          value={value}
          disabled={validated || lost}
          aria-label={t.frequency}
          onChange={(event) => setValue(Number(event.target.value))}
        />
        <progress className="radio-progress" value={Math.min(held, HOLD_SECONDS)} max={HOLD_SECONDS} />
      </div>
    </TaskLayout>
  )
}
