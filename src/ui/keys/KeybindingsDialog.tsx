import { useEffect, useRef, useState } from 'react'
import { resetBindings, setBindings } from '../../game/bindingStore'
import { bind, COMMANDS, type Command } from '../../game/keybindings'
import { useI18n } from '../../i18n/language'
import { BindingRow } from './BindingRow'
import { useBindings } from './useBindings'

const CLEAR_KEYS = ['Backspace', 'Delete']

interface Target {
  command: Command
  slot: number
}

export const KeybindingsDialog = ({ onClose }: { onClose: () => void }) => {
  const { t } = useI18n()
  const ref = useRef<HTMLDialogElement>(null)
  const bindings = useBindings()
  const [target, setTarget] = useState<Target | null>(null)

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal()
  }, [])

  // Captured before the game sees it, so that choosing a key does not also move or act.
  useEffect(() => {
    if (!target) return
    const capture = (event: KeyboardEvent) => {
      event.preventDefault()
      event.stopPropagation()
      setTarget(null)
      if (event.code === 'Escape') return
      const code = CLEAR_KEYS.includes(event.code) ? '' : event.code
      setBindings(bind(bindings, target.command, target.slot, code))
    }
    window.addEventListener('keydown', capture, true)
    return () => window.removeEventListener('keydown', capture, true)
  }, [target, bindings])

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
      <table>
        <tbody>
          {COMMANDS.map((command) => (
            <BindingRow
              key={command}
              command={command}
              codes={bindings[command]}
              listening={target?.command === command ? target.slot : null}
              onListen={(slot) => setTarget({ command, slot })}
            />
          ))}
        </tbody>
      </table>
      <footer>
        <button onClick={resetBindings}>{t.resetKeys}</button>
        <button className="primary" onClick={onClose}>
          {t.close}
        </button>
      </footer>
    </dialog>
  )
}
