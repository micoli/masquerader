import { useI18n } from '../../i18n/language'
import type { RealAction, RealMeetingView, RealPlayerInfo } from '../../shared/realLife/types'
import { VoteResultView } from '../meeting/VoteResultView'
import { VoteStatus } from '../meeting/VoteStatus'
import { PhaseCountdown } from './PhaseCountdown'
import { RealBallot } from './RealBallot'
import '../meeting/MeetingPanel.css'

interface Props {
  meeting: RealMeetingView
  roster: RealPlayerInfo[]
  selfId: string
  canVote: boolean
  onAct: (action: RealAction) => void
}

// The discussion is spoken: the phones only count the time and the votes.
export const RealMeeting = ({ meeting, roster, selfId, canVote, onAct }: Props) => {
  const { t } = useI18n()
  const { stage, seconds, skip, result, ownVote } = meeting

  if (stage === 'result' && result) {
    return (
      <>
        <PhaseCountdown title={t.real.result} help={t.real.resultHelp} seconds={seconds} />
        <VoteResultView result={result} roster={roster} />
      </>
    )
  }

  if (stage === 'discussion') {
    return (
      <>
        <PhaseCountdown title={t.real.discussion} help={t.real.discussionHelp} seconds={seconds} />
        {canVote && (
          <button type="button" className="real-main" aria-pressed={skip.own} onClick={() => onAct({ kind: 'skipDiscussion' })}>
            {skip.own && '✓ '}
            {t.real.readyToVote(skip.count, skip.total)}
          </button>
        )}
      </>
    )
  }

  const help = () => {
    if (!canVote) return t.real.votingGhost
    return ownVote === undefined ? t.real.votingHelp : t.real.votedHelp
  }

  return (
    <>
      <PhaseCountdown title={t.real.voting} help={help()} seconds={seconds} />
      {canVote && ownVote === undefined && (
        <RealBallot
          candidates={roster.filter(({ id, dead, waiting }) => id !== selfId && !dead && !waiting)}
          onVote={(target) => onAct({ kind: 'vote', target })}
        />
      )}
      <VoteStatus roster={roster} meeting={meeting} />
    </>
  )
}
