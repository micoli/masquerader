import { useI18n } from '../../i18n/language'
import type { RealHostControls } from '../../net/realProtocol'
import type { RealAction, RealSnapshot } from '../../shared/realLife/types'
import { BackToLobbyButton } from '../lobby/BackToLobbyButton'
import { DeathNotice } from './DeathNotice'
import { HoldPanel } from './HoldPanel'
import { MeetingCallCard } from './MeetingCallCard'
import { PauseCard } from './PauseCard'
import { PhaseCountdown } from './PhaseCountdown'
import { RealEnd } from './RealEnd'
import { RealMeeting } from './RealMeeting'
import { RealTaskList } from './RealTaskList'
import { ReportDialog } from './ReportDialog'
import { RoundPlayers } from './RoundPlayers'
import { SabotageCard } from './SabotageCard'
import { ScanButton } from './ScanButton'
import { SecretCard } from './SecretCard'
import type { Scan } from './useScan'

interface Props {
  snapshot: RealSnapshot
  controls?: RealHostControls
  scan: Scan
  onAct: (action: RealAction) => void
}

export const RealRound = ({ snapshot, controls, scan, onAct }: Props) => {
  const { t } = useI18n()
  const { phase, seconds, own, progress, found, call, meeting, outcome, sabotage, pause } = snapshot

  const alive = own?.fate === 'alive'
  const active = own && phase === 'playing' && own.fate !== 'fallen'
  const nameOf = (id: string) => snapshot.roster.find((player) => player.id === id)?.name ?? '?'

  if (pause) {
    return (
      <div className="real-page">
        <PauseCard name={pause.by ? nameOf(pause.by) : t.real.theHost} onResume={controls?.resume} />
        <RoundPlayers snapshot={snapshot} onRemove={controls?.remove} />
        {controls && <BackToLobbyButton message={t.confirmInterruptRound} onBack={controls.backToLobby} />}
      </div>
    )
  }

  return (
    <div className="real-page">
      {phase === 'reveal' && <PhaseCountdown title={t.real.reveal} help={t.real.revealHelp} seconds={seconds} />}
      {phase === 'scatter' && <PhaseCountdown title={t.real.scatter} help={t.real.scatterHelp} seconds={seconds} />}
      {phase === 'gathering' && call && (
        <MeetingCallCard
          call={call}
          roster={snapshot.roster}
          seconds={seconds}
          selfId={snapshot.selfId}
          room={snapshot.meetingPoint ?? ''}
          onArrive={alive ? () => onAct({ kind: 'arrive' }) : undefined}
        />
      )}
      {meeting && <RealMeeting meeting={meeting} roster={snapshot.roster} selfId={snapshot.selfId} canVote={alive} onAct={onAct} />}
      {outcome && <RealEnd outcome={outcome} selfId={snapshot.selfId} room={snapshot.meetingPoint} />}
      {own && own.fate !== 'alive' && !outcome && <DeathNotice fate={own.fate} />}
      {phase === 'playing' && own?.poison && <PhaseCountdown title={t.real.poison} help={t.real.poisonHelp} seconds={own.poison} />}
      {sabotage && phase === 'playing' && <SabotageCard sabotage={sabotage} />}
      {active && !own.jammed && <RealTaskList tasks={own.tasks} progress={progress} />}
      {phase === 'playing' && found && <ReportDialog name={nameOf(found)} onAct={onAct} />}
      {!outcome && <RoundPlayers snapshot={snapshot} onRemove={controls?.remove} />}
      {own && !outcome && (
        <button type="button" onClick={() => onAct({ kind: 'pause' })}>
          ⏸ {t.real.pause}
        </button>
      )}
      {controls && <BackToLobbyButton message={outcome ? t.confirmBackToLobby : t.confirmInterruptRound} onBack={controls.backToLobby} />}
      {own && !outcome && (
        <div className="real-bar">
          {active && <ScanButton scan={scan} />}
          <HoldPanel>
            <SecretCard snapshot={snapshot} onAct={onAct} />
          </HoldPanel>
        </div>
      )}
    </div>
  )
}
