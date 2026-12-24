import QrScanner from 'qr-scanner'
import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../../i18n/language'
import { CameraNotice } from './CameraNotice'

interface Props {
  // Called once: the camera stops at the first code read, to spare the battery.
  onRead: (text: string) => void
  onClose: () => void
}

export const Scanner = ({ onRead, onClose }: Props) => {
  const { t } = useI18n()
  const video = useRef<HTMLVideoElement>(null)
  const read = useRef(onRead)
  read.current = onRead
  const [failure, setFailure] = useState<'denied' | 'missing' | null>(null)

  useEffect(() => {
    let done = false
    const scanner = new QrScanner(
      video.current!,
      ({ data }) => {
        if (done) return
        done = true
        scanner.stop()
        read.current(data)
      },
      { returnDetailedScanResult: true, preferredCamera: 'environment', highlightScanRegion: true },
    )
    const fail = async () => {
      const permission = await navigator.permissions?.query({ name: 'camera' as PermissionName }).catch(() => null)
      if (!done) setFailure(permission?.state === 'denied' ? 'denied' : (await QrScanner.hasCamera()) ? 'denied' : 'missing')
    }
    scanner.start().catch(fail)
    return () => {
      done = true
      scanner.destroy()
    }
  }, [])

  return (
    <div className="real-scanner" role="dialog" aria-label={t.real.scan}>
      <video ref={video} muted playsInline />
      {failure ? <CameraNotice failure={failure} /> : <p>{t.real.scanHint}</p>}
      <button type="button" onClick={onClose}>
        {t.close}
      </button>
    </div>
  )
}
