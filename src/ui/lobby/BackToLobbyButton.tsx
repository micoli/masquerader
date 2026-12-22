import { useState } from 'react'
import { useI18n } from '../../i18n/language'
import { ConfirmDialog } from '../common/ConfirmDialog'

interface Props {
  message: string
  className?: string
  onBack: () => void
}

export const BackToLobbyButton = ({ message, className, onBack }: Props) => {
  const { t } = useI18n()
  const [confirming, setConfirming] = useState(false)

  const back = () => {
    setConfirming(false)
    onBack()
  }

  return (
    <>
      <button className={className} onClick={() => setConfirming(true)}>
        {t.backToLobby}
      </button>
      {confirming && <ConfirmDialog message={message} action={t.backToLobby} onConfirm={back} onCancel={() => setConfirming(false)} />}
    </>
  )
}
