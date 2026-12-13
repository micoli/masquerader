import { useI18n } from '../../i18n/language'

interface Props {
  onStart: () => void
  onLater: () => void
}

export const TutorialOffer = ({ onStart, onLater }: Props) => {
  const { t } = useI18n()

  return (
    <aside className="tutorial-offer" role="note">
      <h2>{t.tutorial.offerTitle}</h2>
      <p>{t.tutorial.offerText}</p>
      <div className="tutorial-offer-actions">
        <button className="primary" onClick={onStart}>
          {t.tutorial.offerStart}
        </button>
        <button onClick={onLater}>{t.tutorial.offerLater}</button>
      </div>
    </aside>
  )
}
