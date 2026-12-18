import { useI18n } from '../../i18n/language'
import type { MeetingView } from '../../shared/core/types'

interface Props {
  ownVote: MeetingView['ownVote']
  stage: MeetingView['stage']
  canVote: boolean
  choosing: boolean
  onPick: () => void
  onSkip: () => void
}

export const VoteBar = ({ ownVote, stage, canVote, choosing, onPick, onSkip }: Props) => {
  const { t } = useI18n()
  const waiting = stage === 'discussion'

  return (
    <div className="vote-bar" data-ready={canVote || undefined}>
      <button
        type="button"
        className="primary"
        aria-pressed={choosing}
        disabled={!canVote}
        title={waiting ? t.voteLater : undefined}
        onClick={onPick}
      >
        {choosing ? t.cancel : `🗳️ ${t.vote}`}
      </button>
      <button
        type="button"
        className={ownVote === null ? 'skip-button voted-for' : 'skip-button'}
        disabled={!canVote}
        title={waiting ? t.voteLater : undefined}
        onClick={onSkip}
      >
        {t.skip}
      </button>
    </div>
  )
}
