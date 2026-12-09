import { useI18n } from '../../i18n/language'
import { SETTING_CHOICES, type Settings } from '../../shared/core/settings'

interface Props {
  settings: Settings
  onChange: (changes: Partial<Settings>) => void
}

export const LobbySettings = ({ settings, onChange }: Props) => {
  const { t } = useI18n()

  return (
    <details className="settings">
      <summary>⚙ {t.advancedSettings}</summary>
      {(Object.keys(SETTING_CHOICES) as (keyof typeof SETTING_CHOICES)[]).map((key) => (
        <label key={key}>
          {t[key]}
          <select value={settings[key]} onChange={(e) => onChange({ [key]: Number(e.target.value) })}>
            {SETTING_CHOICES[key].map((choice) => (
              <option key={choice}>{choice}</option>
            ))}
          </select>
        </label>
      ))}
      <label>
        {t.confirmEjects}
        <input
          type="checkbox"
          checked={settings.confirmEjects}
          onChange={(e) => onChange({ confirmEjects: e.target.checked })}
        />
      </label>
    </details>
  )
}
