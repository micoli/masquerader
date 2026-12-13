import { useI18n } from '../../i18n/language'

interface Props {
  // The lesson still to play, if any.
  next: string | null
  onNext: () => void
  onReplay: () => void
  onHome: () => void
}

export const TutorialDone = ({ next, onNext, onReplay, onHome }: Props) => {
  const { t } = useI18n()

  return (
    <div className="tutorial-done" role="dialog" aria-label={t.tutorial.complete.title}>
      <h2>{t.tutorial.complete.title}</h2>
      <p>{next ? t.tutorial.complete.text : t.tutorial.complete.all}</p>
      <div className="tutorial-done-actions">
        {next && (
          <button className="primary" onClick={onNext}>
            {t.tutorial.complete.next}
          </button>
        )}
        <button onClick={onReplay}>{t.tutorial.complete.replay}</button>
        <button onClick={onHome}>{t.tutorial.complete.home}</button>
      </div>
    </div>
  )
}
