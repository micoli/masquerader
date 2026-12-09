import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../i18n/language'
import { InviteButton } from './InviteButton'
import { MuteButton } from './MuteButton'

interface Props {
  code: string
  shareable?: boolean
  onQuit?: () => void
}

export const TopMenu = ({ code, shareable, onQuit }: Props) => {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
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
          {shareable && <InviteButton code={code} />}
          <MuteButton />
          <hr />
          {onQuit && <button onClick={onQuit}>{t.quit}</button>}
        </div>
      )}
    </div>
  )
}
