import { useI18n } from '../../i18n/language'
import type { HostControls } from '../../net/session'
import { SETTING_CHOICES } from '../../shared/core/settings'
import type { Action, Snapshot } from '../../shared/core/types'
import { CREWMATE_ROLES, IMPOSTOR_ROLES, NEUTRAL_ROLES, type SpecialRole } from '../../shared/roles/roles'
import { LOVERS } from '../roles/roleGlyphs'
import { LobbyRoleRow } from './LobbyRoleRow'
import { SettingChoice } from './SettingChoice'

interface Props {
  snapshot: Snapshot
  controls?: HostControls
  onAct: (action: Action) => void
  // A trial is played on the floor, behind the panel.
  onTried?: () => void
}

const GROUPS = [
  { title: 'crewmate', side: 'crewmate', roles: CREWMATE_ROLES },
  { title: 'impostor', side: 'impostor', roles: IMPOSTOR_ROLES },
  { title: 'sideNeutral', side: 'neutral', roles: NEUTRAL_ROLES },
] as const

// Neutrals have nothing to try: their goal is played in a round.
const NOT_PRACTICABLE: SpecialRole[] = [...NEUTRAL_ROLES]

export const LobbyRolesTab = ({ snapshot, controls, onAct, onTried }: Props) => {
  const { t } = useI18n()
  const { settings, special } = snapshot

  const toggleTrial = (role: SpecialRole) => {
    if (special === role) return onAct({ kind: 'practiceRole', role: null })
    onAct({ kind: 'practiceRole', role })
    onTried?.()
  }

  return (
    <>
      <p className="setting-note">{controls ? t.rolesNote : t.settingsHostOnly}</p>
      {GROUPS.map(({ title, side, roles }) => (
        <section key={title}>
          <h4>{t[title]}</h4>
          <p className="setting-note">{t.sideGoals[side]}</p>
          {roles.map((role) => (
            <LobbyRoleRow
              key={role}
              role={role}
              chance={settings.roles[role]}
              trying={special === role}
              onChance={controls && ((chance) => controls.configure({ roles: { ...settings.roles, [role]: chance } }))}
              onTry={NOT_PRACTICABLE.includes(role) ? undefined : () => toggleTrial(role)}
            >
              {role === 'poisoner' && (
                <SettingChoice
                  label={t.poisonSeconds}
                  value={settings.poisonSeconds}
                  choices={SETTING_CHOICES.poisonSeconds}
                  onChange={controls && ((poisonSeconds: number) => controls.configure({ poisonSeconds }))}
                />
              )}
              {role === 'sprinter' && (
                <SettingChoice
                  label={t.sprinterBoost}
                  value={settings.sprinterBoost}
                  choices={SETTING_CHOICES.sprinterBoost}
                  onChange={controls && ((sprinterBoost: number) => controls.configure({ sprinterBoost }))}
                />
              )}
            </LobbyRoleRow>
          ))}
        </section>
      ))}
      <section>
        <h4>{t.lovers.name}</h4>
        <LobbyRoleRow
          role={LOVERS}
          chance={settings.loversChance}
          onChance={controls && ((chance) => controls.configure({ loversChance: chance }))}
        />
      </section>
    </>
  )
}
