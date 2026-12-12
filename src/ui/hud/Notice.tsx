import { useI18n } from '../../i18n/language'
import type { SessionState } from '../../net/session'
import { useElapsed } from './useElapsed'

interface Props {
  state: SessionState
}

const ERRORS = { full: 'gameFull', replaced: 'replaced' } as const

export const Notice = ({ state }: Props) => {
  const { t } = useI18n()
  const { snapshot, error, awaySince } = state
  const elapsed = useElapsed(awaySince)

  if (error === 'hostAway') {
    const successor = snapshot?.roster.find((p) => p.id === snapshot.successor)?.name ?? '?'
    return <p className="notice">{t.hostAway(successor, elapsed)}</p>
  }
  if (error === 'hostLeft') return <p className="notice">{t.hostLeft(elapsed)}</p>
  if (error) return <p className="notice">{t[ERRORS[error]]}</p>
  if (!snapshot) return <p className="notice">{t.connecting}</p>
  if (snapshot.roster.find((p) => p.id === snapshot.selfId)?.waiting) return <p className="notice">{t.waiting}</p>
  return null
}
