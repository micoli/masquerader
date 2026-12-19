import { useI18n } from '../../i18n/language'

interface Props {
  terror: number | null
}

export const TerrorGauge = ({ terror }: Props) => {
  const { t } = useI18n()
  if (terror === null) return null

  return (
    <div className="terror-gauge" role="meter" aria-label={t.terror} aria-valuemin={0} aria-valuemax={100} aria-valuenow={terror}>
      <span className="terror-label">{t.terror}</span>
      <progress className="terror-bar" value={terror} max={100} />
    </div>
  )
}
