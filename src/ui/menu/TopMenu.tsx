import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../../i18n/language'
import type { VoiceChat } from '../audio/voiceChat'
import { HelpDialog } from '../help/HelpDialog'
import { PreferencesDialog } from '../lobby/PreferencesDialog'
import type { OutfitAccess } from '../outfit/OutfitButton'
import type { VoiceChatState } from '../voice/useVoiceChat'
import { VoiceModeSwitch } from '../voice/VoiceModeSwitch'
import { VoiceToggle } from '../voice/VoiceToggle'
import { VoiceVolume } from '../voice/VoiceVolume'
import { MuteButton } from './MuteButton'
import { RejoinDialog } from './RejoinDialog'

interface Props {
  rejoin?: string
  voice?: VoiceChat
  voiceChat: VoiceChatState
  outfit?: OutfitAccess
  onQuit?: () => void
}

export const TopMenu = ({ rejoin, voice, voiceChat, outfit, onQuit }: Props) => {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const [rejoining, setRejoining] = useState(false)
  const [helping, setHelping] = useState(false)
  const [preferring, setPreferring] = useState(false)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent && event.key !== 'Escape') return
      if (event instanceof PointerEvent && root.current?.contains(event.target as Node)) return
      setOpen(false)
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  return (
    <div className="top-menu" ref={root}>
      <button className="burger" aria-expanded={open} aria-label={t.menu} title={t.menu} onClick={() => setOpen(!open)}>
        ☰
      </button>
      {open && (
        <div className="menu-panel">
          <MuteButton />
          {voice && <VoiceToggle enabled={voiceChat.enabled} onToggle={voiceChat.toggle} />}
          {voice && <VoiceModeSwitch mode={voiceChat.mode} onToggle={voiceChat.toggleMode} />}
          {voice && voiceChat.enabled && <VoiceVolume voice={voice} />}
          {rejoin && (
            <button
              onClick={() => {
                setOpen(false)
                setRejoining(true)
              }}
            >
              🔑 {t.rejoinLink}
            </button>
          )}
          <button
            onClick={() => {
              setOpen(false)
              setPreferring(true)
            }}
          >
            ⚙️ {t.lobbyTabs.preferences}
          </button>
          <button
            onClick={() => {
              setOpen(false)
              setHelping(true)
            }}
          >
            ❓ {t.help}
          </button>
          <hr />
          {onQuit && <button onClick={onQuit}>{t.quit}</button>}
        </div>
      )}
      {rejoining && rejoin && <RejoinDialog url={rejoin} onClose={() => setRejoining(false)} />}
      {preferring && <PreferencesDialog outfit={outfit} onClose={() => setPreferring(false)} />}
      {helping && <HelpDialog onClose={() => setHelping(false)} />}
    </div>
  )
}
