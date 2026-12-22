import { CREWMATE_ROLES, IMPOSTOR_ROLES, NEUTRAL_ROLES } from '../../shared/roles/roles'
import type { GlyphId } from '../roles/roleGlyphs'

export const ROLE_GROUPS = [
  { title: 'crewmate', roles: CREWMATE_ROLES },
  { title: 'impostor', roles: IMPOSTOR_ROLES },
  { title: 'sideNeutral', roles: NEUTRAL_ROLES },
] as const

export const roleAnchor = (role: GlyphId) => `help-role-${role}`
