import { useI18n } from '../../i18n/language'
import { isRealRole, LEFT_OUT } from '../../shared/realLife/realRoles'
import type { RealSettings } from '../../shared/realLife/settings'
import { SPECIAL_ROLES } from '../../shared/roles/roles'
import { LobbyRoleRow } from '../lobby/LobbyRoleRow'
import { RoleIcon } from '../roles/RoleIcon'
import { LOVERS } from '../roles/roleGlyphs'

interface Props {
  settings: RealSettings
  onChange?: (changes: Partial<RealSettings>) => void
}

export const RealRolesPanel = ({ settings, onChange }: Props) => {
  const { t } = useI18n()

  return (
    <details className="real-section">
      <summary>{t.real.roles}</summary>
      <p className="setting-note">{onChange ? t.rolesNote : t.settingsHostOnly}</p>
      {SPECIAL_ROLES.filter(isRealRole).map((role) => (
        <LobbyRoleRow
          key={role}
          role={role}
          chance={settings.roles[role]}
          overrides={t.real.roleTexts[role]}
          onChance={onChange && ((chance) => onChange({ roles: { ...settings.roles, [role]: chance } }))}
        />
      ))}
      <LobbyRoleRow role={LOVERS} chance={settings.loversChance} onChance={onChange && ((loversChance) => onChange({ loversChance }))} />
      <h4>{t.real.leftOut}</h4>
      <ul className="real-left-out">
        {SPECIAL_ROLES.map((role) => {
          const reason = LEFT_OUT[role]
          return (
            reason && (
              <li key={role}>
                <RoleIcon glyph={role} size={18} />
                <span>
                  {t.roles[role].name} : {t.real.leftOutReasons[reason]}
                </span>
              </li>
            )
          )
        })}
      </ul>
    </details>
  )
}
