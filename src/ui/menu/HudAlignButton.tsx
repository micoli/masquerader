import { useState } from 'react'
import { useI18n } from '../../i18n/language'
import { setHudAlign } from '../common/hudAlign'
import { loadHudAlign } from '../common/storage'

export const HudAlignButton = () => {
  const { t } = useI18n()
  const [align, setAlign] = useState(loadHudAlign)
  const wide = align === 'wide'

  const toggle = () => {
    const next = wide ? 'centered' : 'wide'
    setHudAlign(next)
    setAlign(next)
  }

  return (
    <button role="switch" aria-checked={wide} title={t.hudAlignHint} onClick={toggle}>
      ↔ {wide ? t.hudWide : t.hudCentered}
    </button>
  )
}
