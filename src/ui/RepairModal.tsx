import { useI18n } from '../i18n/language'
import { LightsGame } from './tasks/LightsGame'

interface Props {
  onDone: () => void
  onClose: () => void
}

export const RepairModal = ({ onDone, onClose }: Props) => {
  const { t } = useI18n()

  return (
    <div className="task-modal" role="dialog" aria-label={t.lightsPanel}>
      <header>
        <h3>{t.lightsPanel}</h3>
        <button aria-label={t.close} onClick={onClose}>
          ✕
        </button>
      </header>
      <LightsGame onDone={onDone} />
    </div>
  )
}
