import type { CSSProperties } from 'react'

interface Props {
  level: number
  target: number
  tolerance: number
  current: boolean
  pouring: boolean
  filled: boolean
  spilled: boolean
}

export const ChampagneFlute = ({ level, target, tolerance, current, pouring, filled, spilled }: Props) => {
  const style = { '--level': level, '--target': target, '--tolerance': tolerance } as CSSProperties
  const className = ['flute', current && 'current', filled && 'filled', spilled && 'spilled'].filter(Boolean).join(' ')

  return (
    <div className={className} style={style} aria-hidden="true">
      {current && pouring && <span className="stream" />}
      <span className="bowl">
        <span className="wine" />
        {current && <span className="target-band" />}
      </span>
      <span className="stem" />
      <span className="foot" />
    </div>
  )
}
