import { useI18n } from '../../i18n/language'
import type { MeetingCall, RealPlayerInfo } from '../../shared/realLife/types'
import { PhaseCountdown } from './PhaseCountdown'

interface Props {
  call: MeetingCall
  roster: RealPlayerInfo[]
  seconds: number | null
}

export const MeetingCallCard = ({ call, roster, seconds }: Props) => {
  const { t } = useI18n()
  const nameOf = (id: string) => roster.find((player) => player.id === id)?.name ?? '?'

  return (
    <>
      <PhaseCountdown title={t.real.gathering(call.room)} help={t.real.gatheringHelp} seconds={seconds} />
      <p className="real-warning">
        {call.body ? t.real.foundBody(nameOf(call.caller), nameOf(call.body)) : t.real.rang(nameOf(call.caller))}
      </p>
    </>
  )
}
