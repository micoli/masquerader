import { useState } from 'react'
import { useI18n } from '../../i18n/language'
import type { Building } from '../../shared/building/building'
import type { Spot } from '../../shared/core/types'
import { Minimap } from './Minimap'

interface Props {
  building: Building
  here: Spot | null
}

export const MinimapToggle = ({ building, here }: Props) => {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)

  return (
    <div className="minimap-box">
      <button type="button" className="minimap-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? t.hideMinimap : t.showMinimap}
      </button>
      {open && <Minimap building={building} here={here} />}
    </div>
  )
}
