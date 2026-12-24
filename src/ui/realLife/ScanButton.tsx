import { useState } from 'react'
import { useI18n } from '../../i18n/language'
import { ScanMessage } from './ScanMessage'
import { Scanner } from './Scanner'
import type { Scan } from './useScan'

interface Props {
  scan: Scan
  label?: string
}

export const ScanButton = ({ scan, label }: Props) => {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)

  const read = (text: string) => {
    setOpen(false)
    scan.send(text)
  }

  return (
    <div className="real-scan">
      <ScanMessage status={scan.status} />
      <button type="button" className="primary real-main" disabled={scan.status === 'waiting'} onClick={() => setOpen(true)}>
        📷 {label ?? t.real.scan}
      </button>
      {open && <Scanner onRead={read} onClose={() => setOpen(false)} />}
    </div>
  )
}
