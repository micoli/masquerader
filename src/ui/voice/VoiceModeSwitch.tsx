import { useI18n } from '../../i18n/language'
import type { VoiceMode } from '../common/storage'

interface Props {
  mode: VoiceMode
  onToggle: () => void
}

export const VoiceModeSwitch = ({ mode, onToggle }: Props) => {
  const { t } = useI18n()

  return (
    <button className="voice-mode" role="switch" aria-checked={mode === 'push'} onClick={onToggle}>
      <span className={mode === 'free' ? 'on' : undefined}>{t.freeTalk}</span>
      <i />
      <span className={mode === 'push' ? 'on' : undefined}>{t.pushToTalk}</span>
    </button>
  )
}
