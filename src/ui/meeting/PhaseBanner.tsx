import { useI18n } from '../../i18n/language'
import type { MeetingView } from '../../shared/core/types'

interface Props {
  stage: MeetingView['stage']
  voteNow: boolean
}

export const PhaseBanner = ({ stage, voteNow }: Props) => {
  const { t } = useI18n()
  const steps = [
    { stage: 'discussion', label: t.phaseDiscussion },
    { stage: 'voting', label: t.phaseVote },
  ] as const
  const help = stage === 'discussion' ? t.phaseDiscussionHelp : stage === 'voting' ? t.phaseVoteHelp : null

  return (
    <div className="phase-banner" data-stage={stage} key={stage}>
      <ol>
        {steps.map((step, index) => (
          <li key={step.stage} aria-current={step.stage === stage ? 'step' : undefined}>
            <b>{index + 1}</b> {step.label}
          </li>
        ))}
      </ol>
      {voteNow && stage === 'voting' ? <strong>{t.voteNow}</strong> : help && <span>{help}</span>}
    </div>
  )
}
