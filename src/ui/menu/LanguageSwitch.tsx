import { DICTIONARIES, type Language, useI18n } from '../../i18n/language'

export const LanguageSwitch = () => {
  const { language, t, setLanguage } = useI18n()

  return (
    <div className="language-switch" role="group" aria-label={t.language}>
      {(Object.keys(DICTIONARIES) as Language[]).map((option) => (
        <button key={option} aria-pressed={option === language} onClick={() => setLanguage(option)}>
          {option.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
