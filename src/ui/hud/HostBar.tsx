import { useI18n } from '../../i18n/language'
import type { HostControls } from '../../net/session'
import type { Snapshot } from '../../shared/core/types'
import { BackToLobbyButton } from '../lobby/BackToLobbyButton'

interface Props {
  controls: HostControls
  snapshot: Snapshot
}

export const HostBar = ({ controls, snapshot }: Props) => {
  const { t } = useI18n()

  if (snapshot.phase !== 'playing') return null

  return (
    <div className="bar corner">
      <BackToLobbyButton message={t.confirmInterruptRound} onBack={controls.backToLobby} />
    </div>
  )
}
