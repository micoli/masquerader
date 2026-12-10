import type { Command } from '../../game/keybindings'
import { KeyName } from './KeyName'
import { useBindings } from './useBindings'

// Shows the first key bound to a command, or nothing when none is.
export const CommandKey = ({ command }: { command: Command }) => {
  const code = useBindings()[command].find(Boolean)
  if (!code) return null

  return (
    <kbd>
      <KeyName code={code} />
    </kbd>
  )
}
