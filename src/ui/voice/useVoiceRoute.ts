import { useEffect } from 'react'
import type { Session } from '../../net/session'
import type { VoiceChat } from '../audio/voiceChat'

export const useVoiceRoute = (session: Session, voice: VoiceChat | undefined) => {
  useEffect(() => {
    if (!voice) return
    return session.subscribeVoice((route) => voice.setRoute(route))
  }, [session, voice])
}
