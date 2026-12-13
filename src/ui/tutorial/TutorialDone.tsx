import { useI18n } from '../../i18n/language'

interface Props {
  onNext: () => void
  onReplay: () => void
  onHome: () => void
  // Goes home and hides the tutorial from there.
  onStop: () => void
}

export const TutorialDone = ({ onNext, onReplay, onHome, onStop }: Props) => {
  const { t } = useI18n()

  return (
    <div className="tutorial-done" role="dialog" aria-label={t.tutorial.complete.title}>
      <h2>{t.tutorial.complete.title}</h2>
      <p>{t.tutorial.complete.text}</p>
      <div className="tutorial-done-actions">
        <button className="primary" onClick={onNext}>
          {t.tutorial.complete.next}
        </button>
        <button onClick={onReplay}>{t.tutorial.complete.replay}</button>
        <button onClick={onHome}>{t.tutorial.complete.home}</button>
      </div>
      <button className="link-button" onClick={onStop}>
        {t.tutorial.complete.stop}
      </button>
    </div>
  )
}
