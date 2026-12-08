import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../../i18n/language'

const STEP_MS = 100
const STEPS = 80

export const TransferGame = ({ onDone }: { onDone: () => void }) => {
  const { t } = useI18n()
  const [started, setStarted] = useState(false)
  const [done, setDone] = useState(0)
  // The parent passes a new callback on every snapshot, which must not restart the timer.
  const doneRef = useRef(onDone)
  doneRef.current = onDone

  useEffect(() => {
    if (!started) return
    let step = 0
    const timer = setInterval(() => {
      setDone(++step)
      if (step < STEPS) return
      clearInterval(timer)
      doneRef.current()
    }, STEP_MS)
    return () => clearInterval(timer)
  }, [started])

  if (!started) return <button onClick={() => setStarted(true)}>{t.transferStart}</button>

  return <progress value={done} max={STEPS} />
}
