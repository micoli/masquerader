import { useState } from 'react'
import { useI18n } from '../../i18n/language'
import type { VoiceChat } from '../audio/voiceChat'

export const VoiceVolume = ({ voice }: { voice: VoiceChat }) => {
  const { t } = useI18n()
  const [volume, setVolume] = useState(voice.listening)

  const change = (next: number) => {
    voice.setVolume(next)
    setVolume(next)
  }

  return (
    <label className="voice-volume">
      {t.voiceVolume}
      <input type="range" min={0} max={1} step={0.05} value={volume} onChange={(event) => change(Number(event.target.value))} />
    </label>
  )
}
