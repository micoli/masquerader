import { useState } from 'react'
import { useI18n } from '../../i18n/language'
import type { PlayerInfo, Spot } from '../../shared/core/types'
import { AlibiDialog } from './AlibiDialog'

interface Props {
  spots: Spot[]
  here: Spot
  companions: PlayerInfo[]
  onSend: (spot: Spot, companion: string | null) => void
}

export const AlibiForm = ({ spots, here, companions, onSend }: Props) => {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)

  return (
    <>
      <button type="button" className="alibi-open" onClick={() => setOpen(true)}>
        {t.giveAlibi}
      </button>
      {open && <AlibiDialog spots={spots} here={here} companions={companions} onSend={onSend} onClose={() => setOpen(false)} />}
    </>
  )
}
