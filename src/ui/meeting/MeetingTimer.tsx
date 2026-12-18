import { type ReactNode, useEffect, useState } from 'react'
import { useI18n } from '../../i18n/language'
import type { MeetingView } from '../../shared/core/types'

const URGENT_SECONDS = 5

interface Props {
  stage: MeetingView['stage']
  seconds: number
  reminder?: string
  children?: ReactNode
}

const useStageDuration = (stage: MeetingView['stage'], seconds: number) => {
  const [duration, setDuration] = useState({ stage, total: seconds })
  const known = duration.stage === stage ? duration.total : seconds

  useEffect(() => {
    setDuration((previous) => (previous.stage === stage ? { stage, total: Math.max(previous.total, seconds) } : { stage, total: seconds }))
  }, [stage, seconds])

  return Math.max(known, seconds, 1)
}

export const MeetingTimer = ({ stage, seconds, reminder, children }: Props) => {
  const { t } = useI18n()
  const total = useStageDuration(stage, seconds)
  const label = {
    discussion: t.voteIn,
    voting: t.voting,
    result: t.resumeIn,
  }[stage]

  return (
    <div
      className={`timer ${stage}`}
      data-urgent={seconds <= URGENT_SECONDS || undefined}
      data-reminder={reminder ? true : undefined}
      role="timer"
    >
      <div className="timer-head">
        <span className="timer-label">{reminder ?? label}</span>
        <strong className="timer-value">
          {seconds}
          <small>s</small>
        </strong>
      </div>
      {children}
      <div className="timer-bar" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={seconds} aria-label={label}>
        <i style={{ width: `${(seconds / total) * 100}%` }} />
      </div>
    </div>
  )
}
