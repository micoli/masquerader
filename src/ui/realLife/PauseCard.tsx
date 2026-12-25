import { useI18n } from '../../i18n/language'

interface Props {
  name: string
  onResume?: () => void
}

export const PauseCard = ({ name, onResume }: Props) => {
  const { t } = useI18n()

  return (
    <section className="real-section" role="alert">
      <h2>⏸ {t.real.paused}</h2>
      <p>{t.real.pausedBy(name)}</p>
      <p>{t.real.pausedHelp}</p>
      {onResume ? (
        <button type="button" className="primary real-main" onClick={onResume}>
          {t.real.resume}
        </button>
      ) : (
        <p>{t.real.pausedHost}</p>
      )}
    </section>
  )
}
