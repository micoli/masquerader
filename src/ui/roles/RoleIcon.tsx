import { GLYPHS, type GlyphId } from './roleGlyphs'

interface Props {
  glyph: GlyphId
  size?: number
}

export const RoleIcon = ({ glyph, size = 24 }: Props) => (
  <svg
    className="role-icon"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    {GLYPHS[glyph]}
  </svg>
)
