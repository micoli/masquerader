import { useI18n } from '../../i18n/language'
import { REAL_FLAGS, REAL_SETTING_CHOICES, type RealChoice, type RealSettings } from '../../shared/realLife/settings'
import { SettingChoice } from '../lobby/SettingChoice'
import { SettingToggle } from '../lobby/SettingToggle'

const CHOICES: RealChoice[] = [
  'impostors',
  'taskCount',
  'killCooldown',
  'poisonSeconds',
  'scatterSeconds',
  'discussionSeconds',
  'votingSeconds',
  'boilerSeconds',
]

interface Props {
  settings: RealSettings
  onChange?: (changes: Partial<RealSettings>) => void
}

export const RealSettingsPanel = ({ settings, onChange }: Props) => {
  const { t } = useI18n()
  const labels = { ...t, scatterSeconds: t.real.scatterSeconds, boilerSeconds: t.real.boilerSeconds }

  return (
    <details className="real-section">
      <summary>{t.real.settings}</summary>
      {!onChange && <p className="setting-note">{t.settingsHostOnly}</p>}
      {CHOICES.map((key) => (
        <SettingChoice
          key={key}
          label={labels[key]}
          value={settings[key]}
          choices={REAL_SETTING_CHOICES[key]}
          onChange={onChange && ((value: number) => onChange({ [key]: value }))}
        />
      ))}
      {REAL_FLAGS.map((key) => (
        <SettingToggle key={key} label={t[key]} checked={settings[key]} onChange={onChange && ((value) => onChange({ [key]: value }))} />
      ))}
    </details>
  )
}
