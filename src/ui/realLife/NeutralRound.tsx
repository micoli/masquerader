import { useI18n } from '../../i18n/language'
import type { RealHostControls } from '../../net/realProtocol'
import type { RealPhase, RealSnapshot } from '../../shared/realLife/types'
import { BackToLobbyButton } from '../lobby/BackToLobbyButton'
import { PauseCard } from './PauseCard'
import { PhaseCountdown } from './PhaseCountdown'
import { RealRoster } from './RealRoster'
import { SabotageCard } from './SabotageCard'

interface Props {
  snapshot: RealSnapshot
  controls?: RealHostControls
}

// The screen of a device without a place: everyone can see it.
export const NeutralRound = ({ snapshot, controls }: Props) => {
  const { t } = useI18n()
  const { phase, seconds, roster, sabotage, pause } = snapshot
  const over = phase === 'ended'
  const titles: Record<RealPhase, string> = {
    lobby: t.real.lobby,
    reveal: t.real.reveal,
    scatter: t.real.scatter,
    playing: t.real.inProgress,
    gathering: t.real.gathering(snapshot.meetingPoint ?? ''),
    meeting: t.real.meeting,
    ended: t.real.over,
  }
  const asking = roster.find(({ id }) => id === pause?.by)?.name ?? t.real.theHost

  return (
    <div className="real-page">
      {pause ? (
        <PauseCard name={asking} onResume={controls?.resume} />
      ) : (
        <PhaseCountdown title={titles[phase]} help={controls ? t.real.unseated : t.real.watching} seconds={seconds} />
      )}
      {!pause && sabotage && phase === 'playing' && <SabotageCard sabotage={sabotage} />}
      <section className="real-section">
        <h3>{t.real.players}</h3>
        <RealRoster snapshot={snapshot} onRemove={controls?.remove} />
      </section>
      {controls && !over && !pause && (
        <button type="button" onClick={controls.pause}>
          ⏸ {t.real.pause}
        </button>
      )}
      {controls && <BackToLobbyButton message={over ? t.confirmBackToLobby : t.confirmInterruptRound} onBack={controls.backToLobby} />}
    </div>
  )
}
