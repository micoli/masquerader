import { useI18n } from '../../i18n/language'
import type { HostControls } from '../../net/session'
import type { Snapshot } from '../../shared/core/types'

interface Props {
  controls: HostControls
  snapshot: Snapshot
}

export const HostBar = ({ controls, snapshot }: Props) => {
  const { t } = useI18n()

  if (snapshot.phase === 'meeting' || snapshot.phase === 'lobby') return null

  return (
    <div className={snapshot.phase === 'ended' ? 'bar over' : 'bar corner'}>
      <button onClick={controls.backToLobby}>{t.backToLobby}</button>
    </div>
  )
}
