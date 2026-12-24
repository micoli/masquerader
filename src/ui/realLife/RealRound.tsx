import { useI18n } from '../../i18n/language'
import type { RealHostControls } from '../../net/realProtocol'
import type { RealSnapshot } from '../../shared/realLife/types'
import { BackToLobbyButton } from '../lobby/BackToLobbyButton'
import { HoldPanel } from './HoldPanel'
import { PhaseCountdown } from './PhaseCountdown'
import { RealTaskList } from './RealTaskList'
import { ScanButton } from './ScanButton'
import { SecretCard } from './SecretCard'
import type { Scan } from './useScan'

interface Props {
  snapshot: RealSnapshot
  controls?: RealHostControls
  scan: Scan
}

export const RealRound = ({ snapshot, controls, scan }: Props) => {
  const { t } = useI18n()
  const { phase, seconds, own, progress } = snapshot

  return (
    <div className="real-page">
      {phase === 'reveal' && <PhaseCountdown title={t.real.reveal} help={t.real.revealHelp} seconds={seconds} />}
      {phase === 'scatter' && <PhaseCountdown title={t.real.scatter} help={t.real.scatterHelp} seconds={seconds} />}
      {phase === 'playing' && own && <RealTaskList tasks={own.tasks} progress={progress} />}
      {own && (
        <HoldPanel>
          <SecretCard snapshot={snapshot} />
        </HoldPanel>
      )}
      {own && phase === 'playing' && <ScanButton scan={scan} />}
      {controls && <BackToLobbyButton message={t.confirmInterruptRound} onBack={controls.backToLobby} />}
    </div>
  )
}
