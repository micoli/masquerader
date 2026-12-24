import type { ReactNode } from 'react'
import { useI18n } from '../../i18n/language'
import type { RoleTexts } from '../../i18n/roles/types'
import { CHANCES, type Chance } from '../../shared/roles/roles'
import { RoleCard } from '../roles/RoleCard'
import { RoleIcon } from '../roles/RoleIcon'
import type { GlyphId } from '../roles/roleGlyphs'
import { SettingChoice } from './SettingChoice'

interface Props {
  role: GlyphId
  chance: Chance
  trying?: boolean
  overrides?: Partial<RoleTexts>
  onChance?: (chance: Chance) => void
  onTry?: () => void
  // The settings of this role alone.
  children?: ReactNode
}

export const LobbyRoleRow = ({ role, chance, trying, overrides, onChance, onTry, children }: Props) => {
  const { t } = useI18n()
  const name = role === 'lovers' ? t.lovers.name : t.roles[role].name

  return (
    <details className={chance > 0 ? 'role-row on' : 'role-row'}>
      <summary>
        <RoleIcon glyph={role} size={20} />
        <span>{name}</span>
        <small>{chance} %</small>
      </summary>
      <RoleCard role={role} hideSideGoal overrides={overrides} />
      <SettingChoice label={t.roleChance} value={chance} choices={CHANCES} format={(value) => `${value} %`} onChange={onChance} />
      {children}
      {onTry && (
        <button type="button" aria-pressed={trying} onClick={onTry}>
          {trying ? t.roleStopTrying : t.roleTry}
        </button>
      )}
    </details>
  )
}
