import { useState } from 'react'
import { useI18n } from '../../i18n/language'
import { HelpDialog } from './HelpDialog'

export const HelpButton = () => {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)

  return (
    <>
      <button className="help-button" aria-label={t.help} title={t.help} onClick={() => setOpen(true)}>
        ?
      </button>
      {open && <HelpDialog onClose={() => setOpen(false)} />}
    </>
  )
}
