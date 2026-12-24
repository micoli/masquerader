import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../../i18n/language'
import { useMuted } from '../audio/useMuted'
import type { VoiceChat } from '../audio/voiceChat'
import { ConfirmDialog } from '../common/ConfirmDialog'
import { CreditsDialog } from '../credits/CreditsDialog'
import { HelpDialog } from '../help/HelpDialog'
import { PreferencesDialog } from '../lobby/PreferencesDialog'
import type { OutfitAccess } from '../outfit/OutfitButton'
import type { VoiceChatState } from '../voice/useVoiceChat'
import { VoiceModeSwitch } from '../voice/VoiceModeSwitch'
import { VoiceToggle } from '../voice/VoiceToggle'
import { VoiceVolume } from '../voice/VoiceVolume'
import { BusVolume } from './BusVolume'
import { MuteButton } from './MuteButton'
import { RejoinDialog } from './RejoinDialog'

interface Props {
  rejoin?: string
  voice?: VoiceChat
  voiceChat?: VoiceChatState
  outfit?: OutfitAccess
  onQuit?: () => void
}

export const TopMenu = ({ rejoin, voice, voiceChat, outfit, onQuit }: Props) => {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const muted = useMuted()
  const [rejoining, setRejoining] = useState(false)
  const [helping, setHelping] = useState(false)
  const [preferring, setPreferring] = useState(false)
  const [crediting, setCrediting] = useState(false)
  const [quitting, setQuitting] = useState(false)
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
          {!muted && (
            <>
              <BusVolume bus="music" label={t.volumeMusic} />
              <BusVolume bus="ambience" label={t.volumeAmbience} />
              <BusVolume bus="sfx" label={t.volumeEffects} />
            </>
          )}
          {voice && voiceChat && <VoiceToggle enabled={voiceChat.enabled} onToggle={voiceChat.toggle} />}
          {voice && voiceChat?.enabled && <VoiceModeSwitch mode={voiceChat.mode} onToggle={voiceChat.toggleMode} />}
          {voice && voiceChat?.enabled && <VoiceVolume voice={voice} />}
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
          <button
            onClick={() => {
              setOpen(false)
              setCrediting(true)
            }}
          >
            🎵 {t.credits}
          </button>
          <hr />
          {onQuit && (
            <button
              onClick={() => {
                setOpen(false)
                setQuitting(true)
              }}
            >
              {t.quit}
            </button>
          )}
        </div>
      )}
      {rejoining && rejoin && <RejoinDialog url={rejoin} onClose={() => setRejoining(false)} />}
      {preferring && <PreferencesDialog outfit={outfit} onClose={() => setPreferring(false)} />}
      {helping && <HelpDialog onClose={() => setHelping(false)} />}
      {crediting && <CreditsDialog onClose={() => setCrediting(false)} />}
      {quitting && onQuit && (
        <ConfirmDialog message={t.confirmQuit} action={t.quit} onConfirm={onQuit} onCancel={() => setQuitting(false)} />
      )}
    </div>
  )
}
