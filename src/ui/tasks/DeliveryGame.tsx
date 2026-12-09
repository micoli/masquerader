import type { CSSProperties } from 'react'
import { useI18n } from '../../i18n/language'

const STARS = 9

interface Props {
  step: number
  validated: boolean
  onDone: () => void
}

export const DeliveryGame = ({ step, validated, onDone }: Props) => {
  const { t } = useI18n()

  if (!validated) return <button onClick={onDone}>{step === 0 ? t.take : t.deliver}</button>

  return (
    <div className="delivery" aria-hidden="true">
      <span className="tray">🍽️</span>
      {Array.from({ length: STARS }, (_, index) => (
        <i key={index} style={{ '--slot': index } as CSSProperties}>
          ✦
        </i>
      ))}
    </div>
  )
}
