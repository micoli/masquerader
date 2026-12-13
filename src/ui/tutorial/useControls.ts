import { keyLabel } from '../../game/keybindings'
import { useI18n } from '../../i18n/language'
import { useBindings, useLayout } from '../keys/useBindings'

const touch = () => matchMedia('(pointer: coarse)').matches

// How the lessons name a control: the key the player bound, or the button on a phone.
export const useControls = () => {
  const { t } = useI18n()
  const bindings = useBindings()
  const layout = useLayout()
  const name = (code: string) => (code === 'Space' ? t.spaceKey : keyLabel(code, layout))

  return (command: string): string => {
    if (touch()) return t.tutorial.buttons[command] ?? command
    if (command === 'move') {
      const codes = [bindings.up, bindings.left, bindings.down, bindings.right].map((slots) => slots.find(Boolean))
      return codes.every(Boolean) ? codes.map((code) => name(code!)).join(' ') : command
    }
    const code = bindings[command as keyof typeof bindings]?.find(Boolean)
    return code ? name(code) : command
  }
}
