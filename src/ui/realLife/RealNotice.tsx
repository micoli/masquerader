import { useI18n } from '../../i18n/language'
import type { RealSessionState } from '../../net/realProtocol'
import { useElapsed } from '../hud/useElapsed'

interface Props {
  state: RealSessionState
}

export const RealNotice = ({ state: { snapshot, error, awaySince } }: Props) => {
  const { t } = useI18n()
  const elapsed = useElapsed(awaySince)

  if (error === 'hostAway') {
    const successor = snapshot?.roster.find(({ id }) => id === snapshot.successor)?.name ?? '?'
    return <p className="notice">{t.hostAway(successor, elapsed)}</p>
  }
  if (error === 'hostLeft') return <p className="notice">{t.hostLeft(elapsed)}</p>
  if (error) return <p className="notice">{error === 'full' ? t.gameFull : t.replaced}</p>
  if (!snapshot) return <p className="notice">{t.connecting}</p>
  if (snapshot.roster.find(({ id }) => id === snapshot.selfId)?.waiting) return <p className="notice">{t.waiting}</p>
  return null
}
