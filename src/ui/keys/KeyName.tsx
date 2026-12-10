import { keyLabel } from '../../game/keybindings'
import { useI18n } from '../../i18n/language'
import { useLayout } from './useBindings'

export const KeyName = ({ code }: { code: string }) => {
  const { t } = useI18n()
  const layout = useLayout()

  return <>{code === 'Space' ? t.spaceKey : keyLabel(code, layout)}</>
}
