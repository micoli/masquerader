import { useI18n } from '../../i18n/language'
import type { RoleTexts } from '../../i18n/roles/types'
import { type SpecialRole, sideOf } from '../../shared/roles/roles'
import { RoleIcon } from './RoleIcon'
import { type GlyphId, LOVERS } from './roleGlyphs'

interface Props {
  role: GlyphId
  hideSideGoal?: boolean
  // What differs from the 3D game.
  overrides?: Partial<RoleTexts>
}

const sideLabel = { crewmate: 'crewmate', impostor: 'impostor', neutral: 'sideNeutral' } as const

export const RoleCard = ({ role, hideSideGoal, overrides }: Props) => {
  const { t } = useI18n()

  if (role === LOVERS) {
    return (
      <article className="role-card lovers">
        <header>
          <RoleIcon glyph={LOVERS} size={40} />
          <h3>{t.lovers.name}</h3>
        </header>
        <dl>
          <dt>{t.roleGoal}</dt>
          <dd>{t.lovers.goal}</dd>
          <dt>{t.rolePower}</dt>
          <dd>{t.lovers.power}</dd>
        </dl>
      </article>
    )
  }

  const texts = { ...t.roles[role], ...overrides }
  const side = sideOf(role as SpecialRole)

  return (
    <article className={`role-card ${side}`}>
      <header>
        <RoleIcon glyph={role} size={40} />
        <div>
          <h3>{texts.name}</h3>
          <small>{t[sideLabel[side]]}</small>
        </div>
      </header>
      <dl>
        {!hideSideGoal && (
          <>
            <dt>{t.roleGoal}</dt>
            <dd>{t.sideGoals[side]}</dd>
          </>
        )}
        <dt>{t.rolePower}</dt>
        <dd>{texts.power}</dd>
        <dt>{t.roleUse}</dt>
        <dd>{texts.use}</dd>
        <dt>{t.roleLimit}</dt>
        <dd>{texts.limit}</dd>
      </dl>
    </article>
  )
}
