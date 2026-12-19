import { useState } from 'react'
import { useI18n } from '../../i18n/language'
import { isMuted, setMuted } from '../audio/engine/audioBus'

export const MuteButton = () => {
  const { t } = useI18n()
  const [muted, setState] = useState(isMuted)

  const toggle = () => {
    setMuted(!muted)
    setState(!muted)
  }

  return (
    <button aria-pressed={muted} aria-label={t.mute} title={t.mute} onClick={toggle}>
      {muted ? '🔇' : '🔊'} {t.mute}
    </button>
  )
}
