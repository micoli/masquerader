import { useEffect } from 'react'
import { setDucked } from './engine/audioBus'
import type { VoiceChat } from './voiceChat'

const POLL_MS = 150
const RELEASE_MS = 700

// Ducks the music and the ambience while another player is heard, and a moment after.
export const useVoiceDucking = (voice: VoiceChat | undefined) => {
  useEffect(() => {
    if (!voice) return
    let lastHeard = -Infinity
    const timer = setInterval(() => {
      const now = performance.now()
      if (voice.speaking().others.length) lastHeard = now
      setDucked(now - lastHeard < RELEASE_MS)
    }, POLL_MS)
    return () => {
      clearInterval(timer)
      setDucked(false)
    }
  }, [voice])
}
