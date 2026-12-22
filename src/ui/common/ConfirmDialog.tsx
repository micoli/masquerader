import { useEffect, useRef } from 'react'
import { useI18n } from '../../i18n/language'

interface Props {
  message: string
  action: string
  onConfirm: () => void
  onCancel: () => void
}

export const ConfirmDialog = ({ message, action, onConfirm, onCancel }: Props) => {
  const { t } = useI18n()
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      className="invite-dialog confirm-dialog"
      aria-label={message}
      onClose={onCancel}
      onClick={(event) => event.target === event.currentTarget && onCancel()}
    >
      <p>{message}</p>
      <div className="dialog-actions">
        <button type="button" onClick={onCancel}>
          {t.cancel}
        </button>
        <button type="button" className="primary" onClick={onConfirm}>
          {action}
        </button>
      </div>
    </dialog>
  )
}
