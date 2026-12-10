import { useI18n } from '../../i18n/language'

interface Props {
  enabled: boolean
  onToggle: () => void
}

export const VoiceToggle = ({ enabled, onToggle }: Props) => {
  const { t } = useI18n()

  return (
    <button aria-pressed={enabled} onClick={onToggle}>
      {enabled ? '🎧' : '🚫'} {t.voiceChat}
    </button>
  )
}
