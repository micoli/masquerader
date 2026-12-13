import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../../i18n/language'
import { Gramophone } from './Gramophone'
import { TaskLayout } from './TaskLayout'
import { Waveform } from './Waveform'
import './TransferGame.css'

const DURATION_MS = 8000

export const TransferGame = ({ validated, onDone }: { validated: boolean; onDone: () => void }) => {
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

  const progress = Math.min(1, elapsed / DURATION_MS)

  return (
    <TaskLayout hint={t.stayStill} status={validated && <span className="recorded">✓ {t.recorded}</span>}>
      <div className="phonograph manor-panel">
        <Gramophone progress={progress} spinning={started && !validated} armDown={started && !validated} />
        {started ? (
          <>
            <p className={validated ? 'recording over' : 'recording'}>● {t.recording}</p>
            <Waveform progress={progress} time={elapsed} done={validated} />
          </>
        ) : (
          <button className="brass-button" onClick={() => setStarted(true)}>
            {t.transferStart}
          </button>
        )}
      </div>
    </TaskLayout>
  )
}
