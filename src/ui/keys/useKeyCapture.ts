import { useEffect, useState } from 'react'
import { setBindings } from '../../game/bindingStore'
import { bind, type Command } from '../../game/keybindings'
import { useBindings } from './useBindings'

const CLEAR_KEYS = ['Backspace', 'Delete']

export interface CaptureTarget {
  command: Command
  slot: number
}

export const useKeyCapture = () => {
  const bindings = useBindings()
  const [target, setTarget] = useState<CaptureTarget | null>(null)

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

  return { bindings, target, listen: setTarget }
}
