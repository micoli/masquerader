import { useState } from 'react'
import { createPortal } from 'react-dom'
import { useI18n } from '../../i18n/language'
import type { PlayerInfo, Spot } from '../../shared/core/types'
import { AlibiDialog } from './AlibiDialog'

interface Props {
  spots: Spot[]
  here: Spot
  companions: PlayerInfo[]
  used: boolean
  onSend: (spot: Spot, companion: string | null) => void
}

export const AlibiForm = ({ spots, here, companions, used, onSend }: Props) => {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)

  return (
    <>
      <button type="button" className="alibi-open" disabled={used} title={used ? t.alibiDone : undefined} onClick={() => setOpen(true)}>
        📍 {t.giveAlibi}
      </button>
      {open &&
        createPortal(
          <AlibiDialog spots={spots} here={here} companions={companions} onSend={onSend} onClose={() => setOpen(false)} />,
          document.body,
        )}
    </>
  )
}
