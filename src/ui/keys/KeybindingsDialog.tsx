import { useEffect, useRef } from 'react'
import { resetBindings } from '../../game/bindingStore'
import { useI18n } from '../../i18n/language'
import { BindingsTable } from './BindingsTable'
import { useKeyCapture } from './useKeyCapture'

export const KeybindingsDialog = ({ onClose }: { onClose: () => void }) => {
  const { t } = useI18n()
  const ref = useRef<HTMLDialogElement>(null)
  const { bindings, target, listen } = useKeyCapture()

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      className="keybindings-dialog"
      aria-label={t.keybindings}
      onClose={onClose}
      onCancel={(event) => target && event.preventDefault()}
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <h2>{t.keybindings}</h2>
      <p>{t.keybindingsHint}</p>
      <BindingsTable bindings={bindings} target={target} onListen={listen} />
      <footer>
        <button onClick={resetBindings}>{t.resetKeys}</button>
        <button className="primary" onClick={onClose}>
          {t.close}
        </button>
      </footer>
    </dialog>
  )
}
