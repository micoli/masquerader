import { useI18n } from '../../i18n/language'

export const DeathFlash = () => {
  const { t } = useI18n()

  return (
    <div className="death-flash" role="alert">
      <span aria-hidden>🔪</span>
      <strong>{t.killed}</strong>
    </div>
  )
}
