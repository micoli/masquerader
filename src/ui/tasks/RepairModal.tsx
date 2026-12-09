import { useI18n } from '../../i18n/language'
import { LightsGame } from './LightsGame'

interface Props {
  onDone: () => void
  onClose: () => void
}

export const RepairModal = ({ onDone, onClose }: Props) => {
  const { t } = useI18n()

  return (
    <div className="task-modal" role="dialog" aria-label={t.lightsPanel}>
      <header>
        <button aria-label={t.close} onClick={onClose}>
          ✕
        </button>
        <h3>{t.lightsPanel}</h3>
      </header>
      <LightsGame onDone={onDone} />
    </div>
  )
}
