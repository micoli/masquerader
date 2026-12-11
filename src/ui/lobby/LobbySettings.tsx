import { useI18n } from '../../i18n/language'
import { BOT_DIFFICULTIES, SETTING_CHOICES, type BotDifficulty, type Settings } from '../../shared/core/settings'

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
        {t.botDifficulty}
        <select
          value={settings.botDifficulty}
          onChange={(e) => onChange({ botDifficulty: e.target.value as BotDifficulty })}
        >
          {BOT_DIFFICULTIES.map((level) => (
            <option key={level} value={level}>
              {t.botDifficulties[level]}
            </option>
          ))}
        </select>
      </label>
      <label>
        {t.confirmEjects}
        <input
          type="checkbox"
          checked={settings.confirmEjects}
          onChange={(e) => onChange({ confirmEjects: e.target.checked })}
        />
      </label>
      <label>
        {t.visualTasks}
        <input
          type="checkbox"
          checked={settings.visualTasks}
          onChange={(e) => onChange({ visualTasks: e.target.checked })}
        />
      </label>
      <label>
        {t.communicationsSabotage}
        <input
          type="checkbox"
          checked={settings.communicationsSabotage}
          onChange={(e) => onChange({ communicationsSabotage: e.target.checked })}
        />
      </label>
      <label>
        {t.doorsSabotage}
        <input
          type="checkbox"
          checked={settings.doorsSabotage}
          onChange={(e) => onChange({ doorsSabotage: e.target.checked })}
        />
      </label>
      <label>
        {t.hostMigration}
        <input
          type="checkbox"
          checked={settings.hostMigration}
          onChange={(e) => onChange({ hostMigration: e.target.checked })}
        />
      </label>
      <p className="setting-note">{t.hostMigrationNote}</p>
    </details>
  )
}
