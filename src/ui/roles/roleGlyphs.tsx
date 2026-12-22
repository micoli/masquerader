import type { ReactNode } from 'react'
import type { SpecialRole } from '../../shared/roles/roles'

export type GlyphId = SpecialRole | 'lovers'

export const LOVERS = 'lovers' as const

// Each glyph is drawn on a 24 × 24 grid with strokes only, in the colour of the text around it.
export const GLYPHS: Record<GlyphId, ReactNode> = {
  butler: (
    <>
      <path d="M3 17h18" />
      <path d="M5 17a7 7 0 0 1 14 0" />
      <path d="M12 10V8" />
      <circle cx="12" cy="7" r="1" />
      <path d="M2 20h20" />
    </>
  ),
  bodyguard: (
    <>
      <path d="M12 3 19 6v5c0 5-3 8-7 10-4-2-7-5-7-10V6z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  perfumer: (
    <>
      <path d="M10 3h4v3h-4z" />
      <path d="M8 10a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2z" />
      <path d="M8 14h8" />
      <path d="M18 5c1 1 1 2 0 3M20 3c2 2 2 4 0 6" />
    </>
  ),
  doorman: (
    <>
      <path d="M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17" />
      <path d="M3 21h18" />
      <circle cx="15" cy="12" r="0.8" />
    </>
  ),
  fortuneTeller: (
    <>
      <circle cx="12" cy="10" r="6" />
      <path d="M7 19h10l-1.5-3h-7z" />
      <path d="M9.5 8.5a3 3 0 0 1 2-1.5" />
    </>
  ),
  firefighter: (
    <>
      <path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z" />
    </>
  ),
  penitent: (
    <>
      <path d="M12 3v18" />
      <path d="M6 9h12" />
      <path d="M9 21h6" />
    </>
  ),
  archivist: (
    <>
      <path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z" />
      <path d="M8 4v16" />
      <path d="M11 8h5M11 12h5" />
    </>
  ),
  poisoner: (
    <>
      <path d="M9 3h6" />
      <path d="M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3" />
      <path d="M8 15h8" />
      <circle cx="11" cy="18" r="0.6" />
      <circle cx="14" cy="17" r="0.6" />
    </>
  ),
  pickpocket: (
    <>
      <path d="M9 4h6l-1 3h-4z" />
      <path d="M8 7c-3 3-4 6-4 9a4 4 0 0 0 4 4h8a4 4 0 0 0 4-4c0-3-1-6-4-9" />
      <path d="M12 12v4" />
    </>
  ),
  forger: (
    <>
      <rect x="3" y="7" width="12" height="14" rx="2" />
      <path d="M9 4h10a2 2 0 0 1 2 2v12" />
      <path d="M6 12h6M6 16h4" />
    </>
  ),
  blackWidow: (
    <>
      <circle cx="12" cy="14" r="3" />
      <path d="M12 11V7" />
      <circle cx="12" cy="5.5" r="1.5" />
      <path d="M9.5 12 5 8M9 14H3M9.5 16 5 20M14.5 12 19 8M15 14h6M14.5 16 19 20" />
    </>
  ),
  prompter: (
    <>
      <path d="M12 3a6 6 0 0 0-3 11v2h6v-2a6 6 0 0 0-3-11z" />
      <path d="M9 19h6M10 21h4" />
      <path d="M4 4l16 16" />
    </>
  ),
  illusionist: (
    <>
      <path d="M7 15V6h10v9" />
      <path d="M7 11h10" />
      <path d="M3 15h18v3H3z" />
      <path d="M19 3l.6 1.4L21 5l-1.4.6L19 7l-.6-1.4L17 5l1.4-.6z" />
    </>
  ),
  falseWitness: (
    <>
      <path d="M4 5h16v11H9l-4 4v-4H4z" />
      <path d="M9.5 9.5a2.5 2 0 1 1 3 2c-.5.3-.5.8-.5 1.5" />
      <circle cx="12" cy="14.2" r="0.5" />
    </>
  ),
  valet: (
    <>
      <circle cx="7.5" cy="12" r="3.5" />
      <path d="M11 12h10M18 12v3M21 12v2" />
    </>
  ),
  sprinter: (
    <>
      <circle cx="15.5" cy="4.5" r="1.8" />
      <path d="M8 9l4-2 3 2-3 5 3 3-1 5" />
      <path d="M15 9l2 3h3M11 15l-2 3H5" />
      <path d="M2 8h3M2 12h4" />
    </>
  ),
  jester: (
    <>
      <path d="M3 17 5 7l5 5 2-8 2 8 5-5 2 10z" />
      <path d="M3 17h18v3H3z" />
      <circle cx="5" cy="5" r="1" />
      <circle cx="12" cy="2.5" r="1" />
      <circle cx="19" cy="5" r="1" />
    </>
  ),
  blackmailer: (
    <>
      <rect x="3" y="6" width="18" height="13" rx="2" />
      <path d="m3 8 9 6 9-6" />
    </>
  ),
  gambler: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="3" />
      <circle cx="9" cy="9" r="0.9" />
      <circle cx="15" cy="9" r="0.9" />
      <circle cx="12" cy="12" r="0.9" />
      <circle cx="9" cy="15" r="0.9" />
      <circle cx="15" cy="15" r="0.9" />
    </>
  ),
  lovers: <path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" />,
}
