import { useI18n } from '../i18n/language'
import type { Snapshot } from '../shared/types'
import { sortRoster } from './sortRoster'

export const Roster = ({ snapshot }: { snapshot: Snapshot }) => {
  const { t } = useI18n()

  return (
    <ul className="roster">
      {sortRoster(snapshot.roster).map(({ id, name, color, bot, connected, dead }) => (
        <li key={id} className={dead ? 'dead' : undefined}>
          <i style={{ background: color }} />
          {name}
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
