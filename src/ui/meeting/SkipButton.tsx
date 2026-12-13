import { useI18n } from '../../i18n/language'
import type { MeetingView } from '../../shared/core/types'

interface Props {
  skip: MeetingView['skip']
  onSkip: () => void
}

export const SkipButton = ({ skip, onSkip }: Props) => {
  const { t } = useI18n()

  return (
    <div className="discussion-skip">
      <button
        type="button"
        className="discussion-skip-button"
        aria-pressed={skip.own}
        aria-label={t.skipDiscussion}
        title={t.skipDiscussion}
        onClick={onSkip}
      >
        ✕
      </button>
      <small>
        {skip.count}/{skip.total}
      </small>
    </div>
  )
}
