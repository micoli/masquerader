import { useI18n } from '../../i18n/language'
import type { Snapshot } from '../../shared/core/types'
import { sortRoster } from '../common/sortRoster'
import { RenameButton } from '../menu/RenameButton'
import type { OutfitAccess } from '../outfit/OutfitButton'

interface Props {
  snapshot: Snapshot
  outfit?: OutfitAccess
  onRename: (name: string) => void
}

export const Roster = ({ snapshot, outfit, onRename }: Props) => {
  const { t } = useI18n()

  return (
    <ul className="roster">
      {sortRoster(snapshot.roster).map(({ id, name, color, bot, connected, dead }) => {
        const entry = (
          <>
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
          </>
        )
        return (
          <li key={id} className={dead ? 'dead' : undefined}>
            {id === snapshot.selfId ? (
              <RenameButton name={name} outfit={outfit} onRename={onRename}>
                {entry}
              </RenameButton>
            ) : (
              entry
            )}
          </li>
        )
      })}
    </ul>
  )
}
