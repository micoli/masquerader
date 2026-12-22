import { useI18n } from '../../i18n/language'
import { RoleCard } from '../roles/RoleCard'
import { LOVERS } from '../roles/roleGlyphs'
import { ROLE_GROUPS, roleAnchor } from './roleGroups'

// Every special role as a card, for the help.
export const RoleGuide = () => {
  const { t } = useI18n()

  return (
    <div className="role-guide">
      {ROLE_GROUPS.map(({ title, roles }) => (
        <section key={title}>
          <h3>{t[title]}</h3>
          {roles.map((role) => (
            <div key={role} id={roleAnchor(role)}>
              <RoleCard role={role} />
            </div>
          ))}
        </section>
      ))}
      <section>
        <h3>{t.lovers.name}</h3>
        <div id={roleAnchor(LOVERS)}>
          <RoleCard role={LOVERS} />
        </div>
      </section>
    </div>
  )
}
