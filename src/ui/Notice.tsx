import { useI18n } from '../i18n/language'
import type { Session, SessionState } from '../net/session'

interface Props {
  state: SessionState
  session: Session
}

export const Notice = ({ state, session }: Props) => {
  const { t } = useI18n()
  const { snapshot, error } = state

  if (error) return <p className="notice">{error === 'full' ? t.gameFull : t.hostLeft}</p>
  if (!snapshot) return <p className="notice">{t.connecting}</p>
  if (snapshot.roster.find((p) => p.id === snapshot.selfId)?.waiting) return <p className="notice">{t.waiting}</p>
  if (snapshot.phase === 'lobby' && !session.controls) return <p className="notice">{t.waitingHost}</p>
  return null
}
