import type { CSSProperties } from 'react'

const PIECES = 36
const COLORS = ['var(--side)', '#fde68a', '#f5f3fa', '#f472b6', '#34d399']

// A golden-ratio spread looks random while staying the same from one render to the next.
const spread = (index: number, salt: number) => ((index + 1) * 0.618034 * salt) % 1

export const Confetti = () => (
  <div className="confetti" aria-hidden>
    {Array.from({ length: PIECES }, (_, index) => (
      <i
        key={index}
        style={
          {
            '--x': spread(index, 1),
            '--delay': spread(index, 7) * 1.6,
            '--duration': 2.2 + spread(index, 13) * 1.6,
            '--drift': spread(index, 3) - 0.5,
            '--spin': spread(index, 5),
            background: COLORS[index % COLORS.length],
          } as CSSProperties
        }
      />
    ))}
  </div>
)
