import { useI18n } from '../../i18n/language'
import { LOVERS } from '../roles/roleGlyphs'
import { RoleLink } from './RoleLink'
import { ROLE_GROUPS } from './roleGroups'

// Shortcuts to the cards of the role guide, further down the help.
export const RoleIndex = () => {
  const { t } = useI18n()

  return (
    <nav className="role-index" aria-label={t.helpRoleIndex}>
      {ROLE_GROUPS.map(({ title, roles }) => (
        <div key={title} role="group" aria-label={t[title]}>
          <small>{t[title]}</small>
          {roles.map((role) => (
            <RoleLink key={role} role={role} name={t.roles[role].name} />
          ))}
        </div>
      ))}
      <div>
        <RoleLink role={LOVERS} name={t.lovers.name} />
      </div>
    </nav>
  )
}
