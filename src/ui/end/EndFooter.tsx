import { useI18n } from '../../i18n/language'
import type { HostControls } from '../../net/session'
import type { Action, Snapshot } from '../../shared/core/types'
import { BackToLobbyButton } from '../lobby/BackToLobbyButton'
import { BuildingPicker } from '../lobby/BuildingPicker'
import { BuildingVotePanel } from '../lobby/BuildingVotePanel'

interface Props {
  snapshot: Snapshot
  controls: HostControls | undefined
  onAct: (action: Action) => void
}

export const EndFooter = ({ snapshot, controls, onAct }: Props) => {
  const { t } = useI18n()

  return (
    <>
      <div className="end-building">
        {snapshot.buildingVote ? (
          <BuildingVotePanel snapshot={snapshot} vote={snapshot.buildingVote} onAct={onAct} />
        ) : (
          <BuildingPicker snapshot={snapshot} onAct={onAct} />
        )}
      </div>
      <footer className="end-footer">
        {controls ? (
          <BackToLobbyButton className="primary" message={t.confirmBackToLobby} onBack={controls.backToLobby} />
        ) : (
          <p className="waiting-host">{t.waitingHost}</p>
        )}
      </footer>
    </>
  )
}
