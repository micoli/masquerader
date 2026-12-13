import { useI18n } from '../../i18n/language'
import type { TutorialView } from '../../shared/tutorial/tutorial'
import { duringMeeting } from './duringMeeting'
import { useControls } from './useControls'

interface Props {
  view: TutorialView
  onLeave: () => void
}

// The instruction of the current step, over the bottom of the screen so the player stays in view.
export const TutorialPanel = ({ view, onLeave }: Props) => {
  const { t } = useI18n()
  const control = useControls()
  if (!view.step) return null
  const step = t.tutorial.steps[view.step]
  if (!step) return null

  return (
    <aside className="tutorial-panel" data-meeting={duringMeeting(view) || undefined} aria-live="polite">
      <div className="tutorial-count" aria-label={t.tutorial.lessonLabel(view.index + 1, view.steps)}>
        {view.index + 1}
      </div>
      <div className="tutorial-body" key={view.step}>
        <h2>{step.title}</h2>
        <p>{step.text(control)}</p>
      </div>
      <button className="tutorial-leave" aria-label={t.tutorial.leave} title={t.tutorial.leave} onClick={onLeave}>
        ✕
      </button>
      <div className="tutorial-progress" role="progressbar" aria-valuemin={0} aria-valuemax={view.steps} aria-valuenow={view.index}>
        <span style={{ width: `${(view.index / view.steps) * 100}%` }} />
      </div>
    </aside>
  )
}
