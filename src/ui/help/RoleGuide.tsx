import { useI18n } from '../../i18n/language'
import { CREWMATE_ROLES, IMPOSTOR_ROLES, NEUTRAL_ROLES } from '../../shared/roles/roles'
import { RoleCard } from '../roles/RoleCard'
import { LOVERS } from '../roles/roleGlyphs'

const GROUPS = [
  { title: 'crewmate', roles: CREWMATE_ROLES },
  { title: 'impostor', roles: IMPOSTOR_ROLES },
  { title: 'sideNeutral', roles: NEUTRAL_ROLES },
] as const

// Every special role as a card, for the help.
export const RoleGuide = () => {
  const { t } = useI18n()

  return (
    <div className="role-guide">
      {GROUPS.map(({ title, roles }) => (
        <section key={title}>
          <h3>{t[title]}</h3>
          {roles.map((role) => (
            <RoleCard key={role} role={role} />
          ))}
        </section>
      ))}
      <section>
        <h3>{t.lovers.name}</h3>
        <RoleCard role={LOVERS} />
      </section>
    </div>
  )
}
