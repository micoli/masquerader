import { useI18n } from '../../i18n/language'

interface Props {
  onStart: () => void
  onSkip: () => void
}

export const TutorialOffer = ({ onStart, onSkip }: Props) => {
  const { t } = useI18n()

  return (
    <aside className="tutorial-offer" role="note">
      <h3>{t.tutorial.offerTitle}</h3>
      <p>{t.tutorial.offerText}</p>
      <div className="tutorial-offer-actions">
        <button className="primary" onClick={onStart}>
          {t.tutorial.offerStart}
        </button>
        <button onClick={onSkip}>{t.tutorial.offerSkip}</button>
      </div>
    </aside>
  )
}
