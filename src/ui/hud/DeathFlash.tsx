import { useI18n } from '../../i18n/language'

export const DeathFlash = ({ ghost }: { ghost: boolean }) => {
  const { t } = useI18n()

  return (
    <div className="death-flash" role="alert">
      <span aria-hidden>{ghost ? '👻' : '🔪'}</span>
      <strong>{ghost ? t.ghost : t.killed}</strong>
    </div>
  )
}
