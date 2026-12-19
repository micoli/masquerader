import { useI18n } from '../../i18n/language'
import { setMuted } from '../audio/engine/audioBus'
import { useMuted } from '../audio/useMuted'

export const MuteButton = () => {
  const { t } = useI18n()
  const muted = useMuted()

  return (
    <button aria-pressed={muted} aria-label={t.mute} title={t.mute} onClick={() => setMuted(!muted)}>
      {muted ? '🔇' : '🔊'} {t.mute}
    </button>
  )
}
