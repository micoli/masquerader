import { useCallback, useEffect, useState } from 'react'
import type { Session } from '../../net/session'
import type { VoiceChat } from '../audio/voiceChat'
import { loadVoiceChat, loadVoiceMode, saveVoiceChat, saveVoiceMode, type VoiceMode } from '../common/storage'

export interface VoiceChatState {
  enabled: boolean
  talking: boolean
  unavailable: boolean
  mode: VoiceMode
  pushing: boolean
  toggle: () => void
  toggleMic: () => void
  toggleMode: () => void
  push: (down: boolean) => void
}

// The host is told on every (re)connection, since it forgets a player who leaves.
export const useVoiceChat = (session: Session, voice: VoiceChat | undefined, selfId: string | undefined): VoiceChatState => {
  const [enabled, setEnabled] = useState(loadVoiceChat)
  const [talking, setTalking] = useState(false)
  const [unavailable, setUnavailable] = useState(false)
  const [mode, setMode] = useState(loadVoiceMode)
  const [pushing, setPushing] = useState(false)

  useEffect(() => voice?.setOpen(mode === 'free' || pushing), [voice, mode, pushing])

  useEffect(() => {
    if (!voice || !selfId) return
    session.act({ kind: 'voice', enabled })
  }, [session, voice, selfId, enabled])

  // Called straight from a click or a key press, so that the browser shows its permission prompt.
  const startMic = useCallback(() => {
    if (!voice) return
    voice.start().then(
      () => {
        setTalking(voice.talking)
        setUnavailable(false)
      },
      () => setUnavailable(true),
    )
  }, [voice])

  const stopMic = useCallback(() => {
    voice?.stop()
    setTalking(false)
  }, [voice])

  const toggle = useCallback(() => {
    saveVoiceChat(!enabled)
    setEnabled(!enabled)
    if (enabled) return stopMic()
    startMic()
  }, [enabled, startMic, stopMic])

  const toggleMic = useCallback(() => (talking ? stopMic() : startMic()), [talking, startMic, stopMic])

  const toggleMode = useCallback(() => {
    const next = mode === 'free' ? 'push' : 'free'
    saveVoiceMode(next)
    setMode(next)
    setPushing(false)
  }, [mode])

  const push = useCallback(
    (down: boolean) => {
      if (down && !talking) startMic()
      setPushing(down)
    },
    [talking, startMic],
  )

  return { enabled: !!voice && enabled, talking, unavailable, mode, pushing, toggle, toggleMic, toggleMode, push }
}
