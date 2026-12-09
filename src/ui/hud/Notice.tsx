import { useI18n } from '../../i18n/language'
import type { SessionState } from '../../net/session'

interface Props {
  state: SessionState
}

export const Notice = ({ state }: Props) => {
  const { t } = useI18n()
  const { snapshot, error } = state

  if (error) return <p className="notice">{error === 'full' ? t.gameFull : t.hostLeft}</p>
  if (!snapshot) return <p className="notice">{t.connecting}</p>
  if (snapshot.roster.find((p) => p.id === snapshot.selfId)?.waiting) return <p className="notice">{t.waiting}</p>
  return null
}
