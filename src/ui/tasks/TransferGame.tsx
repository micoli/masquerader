import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../../i18n/language'
import { Waveform } from './Waveform'

const DURATION_MS = 8000

export const TransferGame = ({ onDone }: { onDone: () => void }) => {
  const { t } = useI18n()
  const [started, setStarted] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  // The parent passes a new callback on every snapshot, which must not restart the recording.
  const doneRef = useRef(onDone)
  doneRef.current = onDone

  useEffect(() => {
    if (!started) return
    const begin = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const time = now - begin
      setElapsed(time)
      if (time >= DURATION_MS) return doneRef.current()
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [started])

  if (!started) return <button onClick={() => setStarted(true)}>{t.transferStart}</button>

  return (
    <>
      <p className="recording">● {t.recording}</p>
      <Waveform progress={Math.min(1, elapsed / DURATION_MS)} time={elapsed} />
      <strong>{t.stayStill}</strong>
    </>
  )
}
