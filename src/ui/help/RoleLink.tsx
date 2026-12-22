import { RoleIcon } from '../roles/RoleIcon'
import type { GlyphId } from '../roles/roleGlyphs'
import { roleAnchor } from './roleGroups'

export const RoleLink = ({ role, name }: { role: GlyphId; name: string }) => (
  <button type="button" onClick={() => document.getElementById(roleAnchor(role))?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
    <RoleIcon glyph={role} size={16} />
    {name}
  </button>
)
