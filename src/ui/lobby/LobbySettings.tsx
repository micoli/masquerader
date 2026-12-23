import { useI18n } from '../../i18n/language'
import type { Universe } from '../../shared/building/buildingSchema'
import { BOT_DIFFICULTIES, DREADS, SETTING_CHOICES, type Settings } from '../../shared/core/settings'
import { SettingChoice } from './SettingChoice'
import { SettingToggle } from './SettingToggle'

type Flag =
  | 'confirmEjects'
  | 'collapsibleMeeting'
  | 'visualTasks'
  | 'surveillance'
  | 'cameraSightLimit'
  | 'cameraTrueColours'
  | 'communicationsSabotage'
  | 'doorsSabotage'
  | 'hostMigration'
type Choice = keyof typeof SETTING_CHOICES

const GROUPS: { title: 'settingsRoles' | 'settingsMeetings' | 'settingsSabotages'; choices: Choice[]; flags: Flag[] }[] = [
  {
    title: 'settingsRoles',
    choices: ['impostors', 'killCooldown', 'taskCount'],
    flags: ['visualTasks', 'surveillance', 'cameraSightLimit', 'cameraTrueColours'],
  },
  { title: 'settingsMeetings', choices: ['discussionSeconds', 'votingSeconds'], flags: ['confirmEjects', 'collapsibleMeeting'] },
  { title: 'settingsSabotages', choices: [], flags: ['communicationsSabotage', 'doorsSabotage'] },
]

interface Props {
  settings: Settings
  // Only the universes with monsters have a level to set.
  universe?: Universe
  onChange?: (changes: Partial<Settings>) => void
}

export const LobbySettings = ({ settings, universe, onChange }: Props) => {
  const { t } = useI18n()
  const change = <K extends keyof Settings>(key: K) => onChange && ((value: Settings[K]) => onChange({ [key]: value }))

  return (
    <>
      {!onChange && <p className="setting-note">{t.settingsHostOnly}</p>}
      {GROUPS.map(({ title, choices, flags }) => (
        <section key={title}>
          <h4>{t[title]}</h4>
          {choices.map((key) => (
            <SettingChoice key={key} label={t[key]} value={settings[key]} choices={SETTING_CHOICES[key]} onChange={change(key)} />
          ))}
          {flags.map((key) => (
            <SettingToggle key={key} label={t[key]} checked={settings[key]} onChange={change(key)} />
          ))}
        </section>
      ))}
      {(universe === 'horror' || universe === 'science-fiction') && (
        <section>
          <h4>{universe === 'horror' ? t.terror : t.aliens}</h4>
          <SettingChoice
            label={universe === 'horror' ? t.dread : t.aggression}
            value={settings.dread}
            choices={DREADS}
            format={(level) => t.dreads[level]}
            onChange={change('dread')}
          />
        </section>
      )}
      <section>
        <h4>{t.bots}</h4>
        <SettingChoice
          label={t.botDifficulty}
          value={settings.botDifficulty}
          choices={BOT_DIFFICULTIES}
          format={(level) => t.botDifficulties[level]}
          onChange={change('botDifficulty')}
        />
      </section>
      <section>
        <h4>{t.settingsHost}</h4>
        <SettingToggle label={t.hostMigration} checked={settings.hostMigration} onChange={change('hostMigration')} />
        <p className="setting-note">{t.hostMigrationNote}</p>
      </section>
    </>
  )
}
