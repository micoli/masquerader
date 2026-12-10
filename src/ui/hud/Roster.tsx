import { useI18n } from '../../i18n/language'
import type { Snapshot } from '../../shared/core/types'
import { sortRoster } from '../common/sortRoster'

export const Roster = ({ snapshot }: { snapshot: Snapshot }) => {
  const { t } = useI18n()

  return (
    <ul className="roster">
      {sortRoster(snapshot.roster).map(({ id, name, color, bot, connected, dead }) => (
        <li key={id} className={dead ? 'dead' : undefined}>
          <i style={{ background: color }} />
          {name}
          {id === snapshot.successor && (
            <span className="successor" title={t.successor} aria-label={t.successor}>
              ⤴
            </span>
          )}
          <small>
            {id === snapshot.selfId && ` (${t.you})`}
            {bot && ` (${t.bot})`}
            {!connected && ` (${t.disconnected})`}
          </small>
        </li>
      ))}
    </ul>
  )
}
