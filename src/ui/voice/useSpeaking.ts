import { useEffect, useState } from 'react'
import type { Speaking, VoiceChat } from '../audio/voiceChat'

const POLL_MS = 150
const SILENCE: Speaking = { self: false, others: [] }

const same = (a: Speaking, b: Speaking) => a.self === b.self && a.others.join() === b.others.join()

export const useSpeaking = (voice: VoiceChat): Speaking => {
  const [speaking, setSpeaking] = useState(SILENCE)

  useEffect(() => {
    const timer = setInterval(() => {
      const next = voice.speaking()
      setSpeaking((previous) => (same(previous, next) ? previous : next))
    }, POLL_MS)
    return () => clearInterval(timer)
  }, [voice])

  return speaking
}
