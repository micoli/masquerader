import { useState } from 'react'
import { useI18n } from '../../i18n/language'
import type { RealPlayerInfo, RealSnapshot } from '../../shared/realLife/types'
import { ConfirmDialog } from '../common/ConfirmDialog'
import { RenameButton } from '../menu/RenameButton'
import { RealPlayerLine } from './RealPlayerLine'

interface Props {
  snapshot: RealSnapshot
  onRename?: (name: string) => void
  onRemove?: (id: string) => void
}

export const RealRoster = ({ snapshot, onRename, onRemove }: Props) => {
  const { t } = useI18n()
  const [removing, setRemoving] = useState<RealPlayerInfo | null>(null)

  const inRound = snapshot.phase !== 'lobby' && snapshot.phase !== 'ended'

  return (
    <>
      <ul className="real-roster">
        {snapshot.roster.map((player) => (
          <li key={player.id} className={player.connected ? undefined : 'away'}>
            {player.id === snapshot.selfId && onRename ? (
              <RenameButton name={player.name} onRename={onRename}>
                <RealPlayerLine player={player} snapshot={snapshot} />
              </RenameButton>
            ) : (
              <RealPlayerLine player={player} snapshot={snapshot} />
            )}
            {onRemove && !player.connected && (
              <button type="button" onClick={() => setRemoving(player)}>
                {t.real.remove}
              </button>
            )}
          </li>
        ))}
      </ul>
      {removing && onRemove && (
        <ConfirmDialog
          message={(inRound ? t.real.confirmDesertion : t.real.confirmRemove)(removing.name)}
          action={t.real.remove}
          onConfirm={() => {
            onRemove(removing.id)
            setRemoving(null)
          }}
          onCancel={() => setRemoving(null)}
        />
      )}
    </>
  )
}
