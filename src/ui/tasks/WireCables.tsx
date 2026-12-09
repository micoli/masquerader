import type { Point } from '../../shared/core/types'

export type Side = 'left' | 'right'

export interface Picked {
  color: string
  side: Side
}

export interface Terminals {
  left: Point
  right: Point
}

interface Props {
  width: number
  height: number
  terminals: Record<string, Terminals>
  targets: string[]
  joined: string[]
  picked: Picked | null
  energized: boolean
}

const DROOP = 56
const REACH = 70
const SAG = 14

const spline = ({ left, right }: Terminals) => {
  const reach = (right.x - left.x) * 0.45
  const y1 = left.y + SAG
  const y2 = right.y + SAG
  return `M${left.x},${left.y} C${left.x + reach},${y1} ${right.x - reach},${y2} ${right.x},${right.y}`
}

// A loose cable hangs from its terminal; the picked one is held out towards the middle.
const hanging = ({ x, y }: Point, direction: 1 | -1, lifted: boolean) => {
  const end = lifted ? { x: x + direction * REACH, y: y + 4 } : { x: x + direction * 22, y: y + DROOP }
  const path = lifted
    ? `M${x},${y} C${x + direction * 25},${y} ${x + direction * 45},${y + 6} ${end.x},${end.y}`
    : `M${x},${y} C${x + direction * 16},${y} ${x + direction * 22},${y + 14} ${end.x},${end.y}`
  return { path, end }
}

const Cable = ({ path, color, className }: { path: string; color: string; className?: string }) => (
  <g className={className}>
    <path d={path} className="cable-shadow" />
    <path d={path} stroke={color} className="cable" />
    <path d={path} className="cable-braid" />
  </g>
)

const ELECTRONS = 6
const FLOW_SECONDS = 0.5

// Bright electrons run along the cable from the left terminal to the right one.
const Energized = ({ path, color }: { path: string; color: string }) => (
  <g className="energized">
    <Cable path={path} color={color} />
    <path d={path} className="current" />
    {Array.from({ length: ELECTRONS }, (_, index) => (
      <circle key={index} r={3.5} className="electron">
        <animateMotion
          path={path}
          dur={`${FLOW_SECONDS}s`}
          begin={`${(-index * FLOW_SECONDS) / ELECTRONS}s`}
          repeatCount="indefinite"
        />
      </circle>
    ))}
  </g>
)

export const WireCables = ({ width, height, terminals, targets, joined, picked, energized }: Props) => (
  <svg className="cables" width={width} height={height} aria-hidden="true">
    {Object.entries(terminals).map(([color, terminal]) => {
      if (joined.includes(color)) {
        return energized ? (
          <Energized key={color} path={spline(terminal)} color={color} />
        ) : (
          <Cable key={color} path={spline(terminal)} color={color} />
        )
      }
      const held = picked?.color === color && picked.side === 'left'
      const loose = hanging(terminal.left, 1, held)
      return (
        <g key={color} className={held ? undefined : 'sway'} style={{ transformOrigin: `${terminal.left.x}px ${terminal.left.y}px` }}>
          <Cable path={loose.path} color={color} />
          <circle cx={loose.end.x} cy={loose.end.y} r={4} className="bare-tip" />
        </g>
      )
    })}
    {targets
      .filter((color) => !joined.includes(color) && terminals[color])
      .map((color) => {
        const { right } = terminals[color]
        const held = picked?.color === color && picked.side === 'right'
        const loose = hanging(right, -1, held)
        return (
          <g key={`target-${color}`} className={held ? undefined : 'sway'} style={{ transformOrigin: `${right.x}px ${right.y}px` }}>
            <Cable path={loose.path} color={color} />
            <circle cx={loose.end.x} cy={loose.end.y} r={4} className="bare-tip" />
          </g>
        )
      })}
  </svg>
)
