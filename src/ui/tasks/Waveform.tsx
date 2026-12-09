const BARS = 48

const level = (index: number, time: number) => {
  const envelope = 0.35 + 0.65 * Math.abs(Math.sin(index * 0.37) * Math.cos(index * 0.11))
  const pulse = 0.6 + 0.4 * Math.sin(time / 90 + index * 0.9)
  return Math.max(0.08, envelope * pulse)
}

interface Props {
  progress: number
  time: number
  done?: boolean
}

export const Waveform = ({ progress, time, done }: Props) => (
  <svg className={done ? 'wave done' : 'wave'} viewBox={`0 0 ${BARS * 6} 60`} role="img" aria-hidden="true">
    {Array.from({ length: BARS }, (_, index) => {
      const recorded = index / BARS < progress
      const height = recorded ? 56 * level(index, time) : 4
      return (
        <rect
          key={index}
          className={recorded ? 'recorded' : undefined}
          style={done ? { animationDelay: `${index * 14}ms` } : undefined}
          x={index * 6 + 1}
          y={30 - height / 2}
          width={4}
          height={height}
          rx={2}
        />
      )
    })}
  </svg>
)
