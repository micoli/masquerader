import { useI18n } from '../../i18n/language'
import type { MeetingCall, RealPlayerInfo } from '../../shared/realLife/types'
import { PhaseCountdown } from './PhaseCountdown'

interface Props {
  call: MeetingCall
  roster: RealPlayerInfo[]
  seconds: number | null
  selfId: string
  room: string
  // Absent for whoever is not waited for.
  onArrive?: () => void
}

export const MeetingCallCard = ({ call, roster, seconds, selfId, room, onArrive }: Props) => {
  const { t } = useI18n()
  const nameOf = (id: string) => roster.find((player) => player.id === id)?.name ?? '?'

  return (
    <>
      <PhaseCountdown title={t.real.gathering(room)} help={t.real.gatheringHelp} seconds={seconds} />
      <p className="real-warning">
        {call.body ? t.real.foundBody(nameOf(call.caller), nameOf(call.body)) : t.real.rang(nameOf(call.caller))}
      </p>
      {call.caller === selfId && <p>{t.real.callOut}</p>}
      <p>{t.real.arrived(call.arrived, call.expected)}</p>
      {onArrive && (
        <button type="button" className="primary real-main" disabled={call.here} onClick={onArrive}>
          {call.here && '✓ '}
          {t.real.here}
        </button>
      )}
    </>
  )
}
