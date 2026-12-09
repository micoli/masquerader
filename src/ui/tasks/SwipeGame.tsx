import { useRef, useState } from 'react'
import { useI18n } from '../../i18n/language'
import { TaskLayout } from './TaskLayout'
import './SwipeGame.css'

const MIN_MS = 400
const MAX_MS = 1500
const GHOST_MS = (MIN_MS + MAX_MS) / 2

export const SwipeGame = ({ validated, onDone }: { validated: boolean; onDone: () => void }) => {
  const { t } = useI18n()
  const [value, setValue] = useState(0)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState<number | null>(null)
  const startedAt = useRef<number | null>(null)

  const swipe = (next: number) => {
    if (startedAt.current === null) {
      startedAt.current = performance.now()
      setAttempt((count) => (count ?? 0) + 1)
    }
    setValue(next)
    setFailed(false)
  }

  const release = () => {
    const duration = performance.now() - (startedAt.current ?? 0)
    startedAt.current = null
    setAttempt(null)
    if (value === 100 && duration >= MIN_MS && duration <= MAX_MS) return onDone()
    setValue(0)
    setFailed(true)
  }

  return (
    <TaskLayout
      hint={t.swipeHint}
      status={
        (validated && <strong className="access">✓ {t.accessGranted}</strong>) ||
        (failed && <span className="swipe-failed">{t.swipeFailed}</span>)
      }
    >
      <div className={validated ? 'swipe manor-panel granted' : 'swipe manor-panel'}>
        <input
          type="range"
          value={value}
          onChange={(e) => swipe(Number(e.target.value))}
          onPointerUp={release}
          onKeyUp={(e) => e.key === 'Enter' && release()}
        />
        {attempt !== null && !validated && (
          <span key={attempt} className="ghost" style={{ animationDuration: `${GHOST_MS}ms` }} />
        )}
        {validated && <span className="sweep" />}
      </div>
    </TaskLayout>
  )
}
