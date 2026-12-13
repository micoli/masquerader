export type Astro = 'sun' | 'moon' | 'saturn'

const RAYS = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4)

interface Props {
  astro: Astro
  // Placement inside a parent <svg>; left out when the icon is a standalone <svg>.
  x?: number
  y?: number
  size?: number
  className?: string
}

// Drawn on a 24×24 grid, in the current colour.
export const AstroIcon = ({ astro, x, y, size, className }: Props) => {
  const frame = { x, y, width: size, height: size, className }
  if (astro === 'sun') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" {...frame}>
        <circle cx={12} cy={12} r={4.5} fill="currentColor" />
        {RAYS.map((angle) => (
          <line
            key={angle}
            x1={12 + 7.5 * Math.cos(angle)}
            y1={12 + 7.5 * Math.sin(angle)}
            x2={12 + 10.5 * Math.cos(angle)}
            y2={12 + 10.5 * Math.sin(angle)}
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
          />
        ))}
      </svg>
    )
  }
  if (astro === 'moon') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" {...frame}>
        <path d="M15.5 3.2A9 9 0 1 0 20.8 15 7.5 7.5 0 0 1 15.5 3.2z" fill="currentColor" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...frame}>
      <circle cx={12} cy={12} r={6} fill="currentColor" />
      <ellipse cx={12} cy={12} rx={10.5} ry={3.3} transform="rotate(-22 12 12)" fill="none" stroke="#000a" strokeWidth={3.4} />
      <ellipse cx={12} cy={12} rx={10.5} ry={3.3} transform="rotate(-22 12 12)" fill="none" stroke="currentColor" strokeWidth={1.7} />
    </svg>
  )
}
