import type { CSSProperties } from 'react'
import { useI18n } from '../../i18n/language'
import { SilverTray } from './SilverTray'
import { TaskLayout } from './TaskLayout'
import './DeliveryGame.css'

const SPARKS = 10

interface Props {
  step: number
  validated: boolean
  onDone: () => void
}

export const DeliveryGame = ({ step, validated, onDone }: Props) => {
  const { t } = useI18n()
  const taking = step === 0
  const scene = ['pantry', 'manor-panel', taking ? 'take' : 'deliver', validated && 'done'].filter(Boolean).join(' ')

  return (
    <TaskLayout>
      <div className={scene}>
        {!taking && <span className="table-spot" />}
        {(taking || validated) && <SilverTray />}
        {validated &&
          Array.from({ length: SPARKS }, (_, index) => (
            <i key={index} style={{ '--angle': `${(index * 360) / SPARKS}deg` } as CSSProperties} />
          ))}
      </div>
      <button className="brass-button" onClick={onDone}>
        {taking ? t.take : t.deliver}
      </button>
    </TaskLayout>
  )
}
