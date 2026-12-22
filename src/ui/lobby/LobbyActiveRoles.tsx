import { useI18n } from '../../i18n/language'
import type { Settings } from '../../shared/core/settings'
import { SPECIAL_ROLES, type SpecialRole } from '../../shared/roles/roles'
import { RoleIcon } from '../roles/RoleIcon'
import { type GlyphId, LOVERS } from '../roles/roleGlyphs'

interface Props {
  settings: Settings
}

export const LobbyActiveRoles = ({ settings }: Props) => {
  const { t } = useI18n()
  const details: Partial<Record<SpecialRole, string>> = {
    poisoner: `${t.poisonSeconds} · ${settings.poisonSeconds}`,
    sprinter: `${t.sprinterBoost} · ${settings.sprinterBoost}`,
  }
  const active: { id: GlyphId; name: string; chance: number; detail?: string }[] = SPECIAL_ROLES.filter(
    (role) => settings.roles[role] > 0,
  ).map((role) => ({ id: role, name: t.roles[role].name, chance: settings.roles[role], detail: details[role] }))
  if (settings.loversChance > 0) active.push({ id: LOVERS, name: t.lovers.name, chance: settings.loversChance })

  if (!active.length) return null

  return (
    <section>
      <h4>{t.activeRoles}</h4>
      <ul className="active-roles">
        {active.map(({ id, name, chance, detail }) => (
          <li key={id}>
            <RoleIcon glyph={id} size={18} />
            <span>{name}</span>
            <small>{chance} %</small>
            {detail && <small className="detail">{detail}</small>}
          </li>
        ))}
      </ul>
    </section>
  )
}
