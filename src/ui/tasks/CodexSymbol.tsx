const GLYPHS = [
  'M12 4L21 20H3Z',
  'M12 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16z M12 11a1 1 0 1 0 0 2a1 1 0 1 0 0-2z',
  'M5 5h14v14H5z',
  'M12 3L21 12L12 21L3 12Z',
  'M5 5L19 19M19 5L5 19',
  'M3 12q3-6 6 0t6 0t6 0',
  'M12 3L14 10L21 12L14 14L12 21L10 14L3 12L10 10Z',
  'M5 4h14L5 20h14Z',
]

export const CodexSymbol = ({ symbol, className }: { symbol: number; className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinejoin="round"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <path d={GLYPHS[symbol]} />
  </svg>
)
