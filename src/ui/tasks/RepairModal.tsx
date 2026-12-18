import { useRef, useState } from 'react'
import { useI18n } from '../../i18n/language'
import type { Universe } from '../../shared/building/buildingSchema'
import { LightsGame } from './LightsGame'
import { RadioGame } from './RadioGame'

const VALIDATED_MS = 1000

interface Props {
  kind: 'lights' | 'communications'
  universe?: Universe
  onDone: () => void
  onClose: () => void
}

export const RepairModal = ({ kind, universe, onDone, onClose }: Props) => {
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

  const title = kind === 'lights' ? t.lightsPanel : t.radioPanel
  const Game = kind === 'lights' ? LightsGame : RadioGame

  return (
    <div className={validated ? 'task-modal celebrating' : 'task-modal'} data-universe={universe} role="dialog" aria-label={title}>
      <header>
        <button aria-label={t.close} onClick={onClose}>
          ✕
        </button>
        <h3>{title}</h3>
      </header>
      <div className={validated ? 'validated' : undefined}>
        <Game validated={validated} onDone={done} />
      </div>
    </div>
  )
}
