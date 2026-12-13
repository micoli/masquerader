export type SabotageIconKind = 'lights' | 'boiler' | 'communications' | 'doors'

const PATHS: Record<SabotageIconKind, string[]> = {
  lights: ['M9 18h6', 'M10 21h4', 'M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z'],
  boiler: ['M12 3c3 4 6 6 6 10a6 6 0 0 1-12 0c0-3 2-5 3-7 1 2 2 3 3 3z'],
  communications: ['M5 12a10 10 0 0 1 14 0', 'M8 15a6 6 0 0 1 8 0', 'M12 19h.01'],
  doors: ['M6 21V4h9l3 2v15', 'M4 21h16', 'M12 12h.01'],
}

export const SabotageIcon = ({ kind }: { kind: SabotageIconKind }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {PATHS[kind].map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
)
