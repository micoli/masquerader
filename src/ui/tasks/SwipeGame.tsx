import { useRef, useState } from 'react'
import { useI18n } from '../../i18n/language'

const MIN_MS = 400
const MAX_MS = 1500

export const SwipeGame = ({ onDone }: { onDone: () => void }) => {
  const { t } = useI18n()
  const [value, setValue] = useState(0)
  const [failed, setFailed] = useState(false)
  const startedAt = useRef<number | null>(null)

  const swipe = (next: number) => {
    startedAt.current ??= performance.now()
    setValue(next)
    setFailed(false)
  }

  const release = () => {
    const duration = performance.now() - (startedAt.current ?? 0)
    startedAt.current = null
    if (value === 100 && duration >= MIN_MS && duration <= MAX_MS) return onDone()
    setValue(0)
    setFailed(true)
  }

  return (
    <>
      <p>{t.swipeHint}</p>
      <input
        type="range"
        value={value}
        onChange={(e) => swipe(Number(e.target.value))}
        onPointerUp={release}
        onKeyUp={(e) => e.key === 'Enter' && release()}
      />
      {failed && <p role="status">{t.swipeFailed}</p>}
    </>
  )
}
