import { useRef, useState } from 'react'
import { useI18n } from '../../i18n/language'
import { LightsGame } from './LightsGame'

const VALIDATED_MS = 1000

interface Props {
  onDone: () => void
  onClose: () => void
}

export const RepairModal = ({ onDone, onClose }: Props) => {
  const { t } = useI18n()
  const [validated, setValidated] = useState(false)
  // The parent passes a new callback on every snapshot.
  const finish = useRef(onDone)
  finish.current = onDone

  // The repaired panel stays on screen for a moment before it closes.
  const done = () => {
    if (validated) return
    setValidated(true)
    setTimeout(() => finish.current(), VALIDATED_MS)
  }

  return (
    <div className={validated ? 'task-modal celebrating' : 'task-modal'} role="dialog" aria-label={t.lightsPanel}>
      <header>
        <button aria-label={t.close} onClick={onClose}>
          ✕
        </button>
        <h3>{t.lightsPanel}</h3>
      </header>
      <div className={validated ? 'validated' : undefined}>
        <LightsGame validated={validated} onDone={done} />
      </div>
    </div>
  )
}
