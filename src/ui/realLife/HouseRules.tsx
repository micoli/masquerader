import { useI18n } from '../../i18n/language'

export const HouseRules = () => {
  const { t } = useI18n()

  return (
    <details className="real-section">
      <summary>{t.real.houseRules}</summary>
      <ul className="real-notes">
        {t.real.houseRulesList.map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ul>
    </details>
  )
}
