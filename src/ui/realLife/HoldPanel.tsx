import { type KeyboardEvent, type ReactNode, useEffect, useState } from 'react'
import { useI18n } from '../../i18n/language'

interface Props {
  children: ReactNode
}

const isPress = ({ key }: KeyboardEvent): boolean => key === ' ' || key === 'Enter'

// Shows its content only while the button is held, so that nobody reads it over a shoulder.
export const HoldPanel = ({ children }: Props) => {
  const { t } = useI18n()
  const [held, setHeld] = useState(false)
  const hide = () => setHeld(false)

  useEffect(() => {
    if (!held) return
    const release = () => setHeld(false)
    window.addEventListener('blur', release)
    document.addEventListener('visibilitychange', release)
    return () => {
      window.removeEventListener('blur', release)
      document.removeEventListener('visibilitychange', release)
    }
  }, [held])

  return (
    <div className="real-hold">
      <button
        type="button"
        className="real-main"
        aria-pressed={held}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId)
          setHeld(true)
        }}
        onPointerUp={hide}
        onPointerCancel={hide}
        onLostPointerCapture={hide}
        onContextMenu={(event) => event.preventDefault()}
        onKeyDown={(event) => isPress(event) && setHeld(true)}
        onKeyUp={hide}
        onBlur={hide}
      >
        {held ? t.real.holdHint : `🔒 ${t.real.hold}`}
      </button>
      {held && <div className="real-secret">{children}</div>}
    </div>
  )
}
