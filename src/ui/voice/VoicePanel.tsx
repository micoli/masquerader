import { useEffect } from 'react'
import { useI18n } from '../../i18n/language'
import type { PlayerInfo } from '../../shared/core/types'
import type { VoiceChat } from '../audio/voiceChat'
import { PlayerTag } from '../hud/PlayerTag'
import { useSpeaking } from './useSpeaking'
import type { VoiceChatState } from './useVoiceChat'
import { getBindings } from '../../game/bindingStore'
import { commandOf } from '../../game/keybindings'
import { CommandKey } from '../keys/CommandKey'

const isMicKey = (code: string) => commandOf(getBindings(), code) === 'mic'

const isTextField = (target: EventTarget | null) => target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement

interface Props {
  voice: VoiceChat
  voiceChat: VoiceChatState
  roster: PlayerInfo[]
  active: boolean
}

export const VoicePanel = ({ voice, voiceChat, roster, active }: Props) => {
  const { t } = useI18n()
  const { talking, unavailable, mode, pushing, toggleMic, push } = voiceChat
  const speaking = useSpeaking(voice)
  const pushToTalk = mode === 'push'

  useEffect(() => {
    if (!active) return
    const onDown = (event: KeyboardEvent) => {
      if (!isMicKey(event.code) || event.repeat || isTextField(event.target)) return
      if (pushToTalk) return push(true)
      toggleMic()
    }
    const onUp = (event: KeyboardEvent) => {
      if (isMicKey(event.code) && pushToTalk) push(false)
    }
    const release = () => pushToTalk && push(false)
    window.addEventListener('keydown', onDown)
    window.addEventListener('keyup', onUp)
    window.addEventListener('blur', release)
    return () => {
      window.removeEventListener('keydown', onDown)
      window.removeEventListener('keyup', onUp)
      window.removeEventListener('blur', release)
    }
  }, [active, pushToTalk, push, toggleMic])

  const open = pushToTalk ? talking && pushing : talking
  const label = pushToTalk ? t.holdToTalk : talking ? t.micOff : t.micOn
  const holding = pushToTalk
    ? {
        onPointerDown: () => push(true),
        onPointerUp: () => push(false),
        onPointerLeave: () => push(false),
        onPointerCancel: () => push(false),
        onContextMenu: (event: React.MouseEvent) => event.preventDefault(),
      }
    : { onClick: toggleMic }
  const voices = roster.filter((player) => speaking.others.includes(player.id))

  return (
    <div className="voice-panel">
      <button
        className={open && speaking.self ? 'mic speaking' : 'mic'}
        aria-pressed={open}
        aria-label={label}
        title={label}
        {...holding}
      >
        {open ? '🎙️' : pushToTalk ? '✋' : '🔇'} <CommandKey command="mic" />
      </button>
      {unavailable && !talking && <p className="mic-error">{t.micUnavailable}</p>}
      {voices.length > 0 && (
        <ul>
          {voices.map((player) => (
            <li key={player.id}>
              <PlayerTag player={player} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
