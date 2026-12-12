import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../../i18n/language'
import { inviteUrl } from '../common/invite'
import { HudAlignButton } from './HudAlignButton'
import { InviteButton } from './InviteButton'
import { InviteDialog } from './InviteDialog'
import { HelpDialog } from '../help/HelpDialog'
import { KeybindingsDialog } from '../keys/KeybindingsDialog'
import { MuteButton } from './MuteButton'
import { RejoinDialog } from './RejoinDialog'
import { RenameDialog } from './RenameDialog'
import type { VoiceChat } from '../audio/voiceChat'
import { VoiceModeSwitch } from '../voice/VoiceModeSwitch'
import { VoiceToggle } from '../voice/VoiceToggle'
import type { VoiceChatState } from '../voice/useVoiceChat'
import { VoiceVolume } from '../voice/VoiceVolume'

interface Props {
  code: string
  rejoin?: string
  voice?: VoiceChat
  voiceChat: VoiceChatState
  shareable?: boolean
  name?: string
  onRename?: (name: string) => void
  onQuit?: () => void
}

export const TopMenu = ({ code, rejoin, voice, voiceChat, shareable, name, onRename, onQuit }: Props) => {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const [inviting, setInviting] = useState(false)
  const [copied, setCopied] = useState(false)
  const [binding, setBinding] = useState(false)
  const [rejoining, setRejoining] = useState(false)
  const [renaming, setRenaming] = useState(false)
  const [helping, setHelping] = useState(false)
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

  const invite = () => {
    setOpen(false)
    setInviting(true)
    setCopied(false)
    navigator.clipboard?.writeText(inviteUrl(code)).then(
      () => setCopied(true),
      () => setCopied(false),
    )
  }

  return (
    <div className="top-menu" ref={root}>
      <button className="burger" aria-expanded={open} aria-label={t.menu} title={t.menu} onClick={() => setOpen(!open)}>
        ☰
      </button>
      {open && (
        <div className="menu-panel">
          {shareable && <InviteButton code={code} onInvite={invite} />}
          <MuteButton />
          <HudAlignButton />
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
          {onRename && (
            <button
              onClick={() => {
                setOpen(false)
                setRenaming(true)
              }}
            >
              ✏️ {t.changeNickname}
            </button>
          )}
          <button
            onClick={() => {
              setOpen(false)
              setBinding(true)
            }}
          >
            ⌨️ {t.keybindings}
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
      {renaming && onRename && <RenameDialog current={name ?? ''} onRename={onRename} onClose={() => setRenaming(false)} />}
      {helping && <HelpDialog onClose={() => setHelping(false)} />}
      {binding && <KeybindingsDialog onClose={() => setBinding(false)} />}
      {inviting && <InviteDialog code={code} copied={copied} onClose={() => setInviting(false)} />}
    </div>
  )
}
