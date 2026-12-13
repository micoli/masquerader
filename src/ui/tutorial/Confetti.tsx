import { type CSSProperties, useMemo } from 'react'

const PIECES = 90
const COLORS = ['#a78bfa', '#34d399', '#fbbf24', '#f43f5e', '#60a5fa', '#f5f3fa']

const piece = (index: number): CSSProperties => {
  const around = (base: number, spread: number) => base + Math.random() * spread
  return {
    left: `${around(0, 100)}%`,
    width: `${around(6, 6)}px`,
    height: `${around(8, 8)}px`,
    background: COLORS[index % COLORS.length],
    animationDelay: `${around(0, 2.5)}s`,
    animationDuration: `${around(3, 3)}s`,
    ['--drift' as string]: `${around(-80, 160)}px`,
    ['--turn' as string]: `${around(360, 720)}deg`,
  }
}

// A rain of paper, for the end of the tutorial; it does not catch the pointer.
export const Confetti = () => {
  const pieces = useMemo(() => Array.from({ length: PIECES }, (_, index) => piece(index)), [])

  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((style, index) => (
        <span key={index} style={style} />
      ))}
    </div>
  )
}
